"use server";

import { revalidatePath } from "next/cache";
import { getAdminUser } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

const MAX_INT32 = 2147483647;
const FETCH_SIZE = 1000;

type InputRow = {
  sourceRow: number; name: string; sku: string; description: string; shortDescription: string;
  price: string; compareAtPrice: string; category: string; subcategory: string;
  quantity: string; minimumOrderQuantity: string; lowStockThreshold: string; isActive: boolean;
};
type ResultRow = { source_row: number; status: "created" | "failed" | "invalid"; product_id: string | null; message: string };

function clean(value: unknown, max: number): string { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function amount(value: string, optional: boolean): number | null {
  if (!value.trim()) return optional ? null : Number.NaN;
  const normalized = value.replace(/₹/g, "").replace(/\b(?:inr|rs\.?|rupees?)\b/gi, "").replace(/[\s,]/g, "");
  if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) return Number.NaN;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}
function integer(value: string, fallback: number): number {
  if (!value.trim()) return fallback;
  if (!/^\d+$/.test(value.trim())) return Number.NaN;
  const parsed = Number(value.trim());
  return Number.isSafeInteger(parsed) ? parsed : Number.NaN;
}
function slugify(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("en-IN")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 160);
}
async function existingSlugs(supabase: Awaited<ReturnType<typeof createClient>>): Promise<Set<string>> {
  const result = new Set<string>();
  for (let offset = 0; ; offset += FETCH_SIZE) {
    const { data, error } = await supabase.from("products").select("slug").not("slug", "is", null).order("id").range(offset, offset + FETCH_SIZE - 1);
    if (error) throw new Error(`Could not check existing slugs: ${error.message}`);
    const batch = (data ?? []) as Array<{ slug: string | null }>;
    batch.forEach((item) => { if (item.slug) result.add(item.slug.toLocaleLowerCase("en-IN")); });
    if (batch.length < FETCH_SIZE) break;
  }
  return result;
}

export async function commitCatalogImport(inputRows: InputRow[]): Promise<{ results?: ResultRow[]; error?: string }> {
  try {
    const user = await getAdminUser();
    if (!user) return { error: "Your admin session is no longer valid. Sign in again." };
    if (!Array.isArray(inputRows) || inputRows.length < 1 || inputRows.length > 250) return { error: "Import between 1 and 250 valid rows at a time." };

    const supabase = await createClient();
    // Existing catalogue slugs are still checked here. Category and subcategory
    // resolution is handled by the database RPC so a clean store can be imported
    // directly from a workbook without pre-creating taxonomy records.
    const usedSlugs = await existingSlugs(supabase);

    const validationFailures: ResultRow[] = [];
    const rpcRows: Array<Record<string, unknown>> = [];
    for (const row of inputRows) {
      const sourceRow = Number.isSafeInteger(row?.sourceRow) && row.sourceRow > 0 ? row.sourceRow : 0;
      const name = clean(row?.name, 255);
      const sku = clean(row?.sku, 120);
      const price = amount(clean(row?.price, 80), false);
      const compareAtPrice = amount(clean(row?.compareAtPrice, 80), true);
      const quantity = integer(clean(row?.quantity, 30), 0);
      const moq = integer(clean(row?.minimumOrderQuantity, 30), 1);
      const threshold = integer(clean(row?.lowStockThreshold, 30), 10);
      const description = clean(row?.description, 10000);
      const shortDescription = clean(row?.shortDescription, 500);
      const issues: string[] = [];
      if (!sourceRow) issues.push("Source row is invalid.");
      if (!name) issues.push("Product name is required.");
      if (price === null || !Number.isFinite(price) || price < 0) issues.push("Price must be a non-negative number.");
      if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice < 0)) issues.push("Compare-at price must be a non-negative number.");
      if (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > MAX_INT32) issues.push("Initial stock must be a non-negative whole number.");
      if (!Number.isSafeInteger(moq) || moq < 1 || moq > MAX_INT32) issues.push("MOQ must be a positive whole number.");
      if (!Number.isSafeInteger(threshold) || threshold < 0 || threshold > MAX_INT32) issues.push("Low-stock threshold must be a non-negative whole number.");

      const categoryName = clean(row?.category, 255);
      const subcategoryName = clean(row?.subcategory, 255);
      const categorySlug = categoryName ? slugify(categoryName) : "";
      const subcategorySlug = subcategoryName ? slugify(subcategoryName) : "";
      if (categoryName && !categorySlug) issues.push(`Category “${categoryName}” needs at least one letter or number.`);
      if (subcategoryName && !categoryName) issues.push("Choose a category before assigning a subcategory.");
      if (subcategoryName && !subcategorySlug) issues.push(`Subcategory “${subcategoryName}” needs at least one letter or number.`);
      if (typeof row?.isActive !== "boolean") issues.push("Status must be Active or Inactive.");
      if (issues.length) {
        validationFailures.push({ source_row: sourceRow, status: "invalid", product_id: null, message: issues.join(" ") });
        continue;
      }

      const base = slugify(name) || `product-${sourceRow}`;
      let slug = base;
      if (usedSlugs.has(slug)) slug = `${base}-${slugify(sku) || sourceRow}`.slice(0, 190).replace(/-+$/g, "");
      const root = slug;
      let suffix = 2;
      while (usedSlugs.has(slug)) { slug = `${root}-${suffix}`.slice(0, 200); suffix += 1; }
      usedSlugs.add(slug.toLocaleLowerCase("en-IN"));

      rpcRows.push({
        source_row: sourceRow,
        category_name: categoryName || null,
        category_slug: categorySlug || null,
        subcategory_name: subcategoryName || null,
        subcategory_slug: subcategorySlug || null,
        name, slug, description, short_description: shortDescription, price, compare_at_price: compareAtPrice,
        sku: sku || null, is_active: row.isActive, quantity, minimum_order_quantity: moq, low_stock_threshold: threshold,
      });
    }

    let dbResults: ResultRow[] = [];
    if (rpcRows.length) {
      const { data, error } = await supabase.rpc("admin_import_products_batch", { p_rows: rpcRows });
      if (error) return { error: `The import could not be processed. ${error.message}` };
      if (!Array.isArray(data)) return { error: "The database returned an unexpected import response. Refresh and verify products before retrying." };
      dbResults = data.map((item) => {
        const record = item as Record<string, unknown>;
        const status = record.status === "created" ? "created" : "failed";
        return { source_row: Number(record.source_row ?? 0), status, product_id: typeof record.product_id === "string" ? record.product_id : null, message: typeof record.message === "string" ? record.message : "Import failed." };
      });
    }

    const results = [...validationFailures, ...dbResults].sort((a, b) => a.source_row - b.source_row);
    if (dbResults.some((item) => item.status === "created")) {
      revalidatePath("/admin/products");
      revalidatePath("/admin/inventory");
      revalidatePath("/admin/catalog-upload");
    }
    return { results };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unexpected catalogue import error." };
  }
}

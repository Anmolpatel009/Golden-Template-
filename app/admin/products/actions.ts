"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

function textField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function requiredNumber(
  formData: FormData,
  name: string,
  label: string,
  minimum: number,
  integer = false,
): number {
  const raw = textField(formData, name);
  const value = Number(raw);
  if (!raw || !Number.isFinite(value) || value < minimum || (integer && !Number.isInteger(value))) {
    redirect(`/admin/products/new?error=${encodeURIComponent(`${label} is invalid.`)}`);
  }
  return value;
}

function optionalNumber(formData: FormData, name: string, label: string): number | null {
  const raw = textField(formData, name);
  if (!raw) return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) {
    redirect(`/admin/products/new?error=${encodeURIComponent(`${label} is invalid.`)}`);
  }
  return value;
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function createProduct(formData: FormData): Promise<void> {
  const user = await getAdminUser();
  if (!user) redirect("/login?next=%2Fadmin%2Fproducts%2Fnew");

  const name = textField(formData, "name");
  const slug = textField(formData, "slug").toLowerCase();
  const categoryId = textField(formData, "category_id");
  const subcategoryId = textField(formData, "subcategory_id");
  const sku = textField(formData, "sku");

  if (!name || !slug) {
    redirect(`/admin/products/new?error=${encodeURIComponent("Product name and slug are required.")}`);
  }
  if (categoryId && !isUuid(categoryId)) {
    redirect(`/admin/products/new?error=${encodeURIComponent("Choose a valid category.")}`);
  }
  if (subcategoryId && !isUuid(subcategoryId)) {
    redirect(`/admin/products/new?error=${encodeURIComponent("Choose a valid subcategory.")}`);
  }

  const price = requiredNumber(formData, "price", "Price", 0);
  const compareAtPrice = optionalNumber(formData, "compare_at_price", "Compare-at price");
  const quantity = requiredNumber(formData, "quantity", "Initial stock", 0, true);
  const minimumOrderQuantity = requiredNumber(formData, "minimum_order_quantity", "Minimum order quantity", 1, true);
  const lowStockThreshold = requiredNumber(formData, "low_stock_threshold", "Low-stock threshold", 0, true);

  const supabase = await createClient();
  const { data: productId, error } = await supabase.rpc("admin_create_product_with_inventory", {
    p_category_id: categoryId || null,
    p_subcategory_id: subcategoryId || null,
    p_name: name,
    p_slug: slug,
    p_description: textField(formData, "description") || null,
    p_short_description: textField(formData, "short_description") || null,
    p_price: price,
    p_compare_at_price: compareAtPrice,
    p_sku: sku || null,
    p_is_active: formData.get("is_active") === "true",
    p_quantity: quantity,
    p_minimum_order_quantity: minimumOrderQuantity,
    p_low_stock_threshold: lowStockThreshold,
  });

  if (error) {
    redirect(`/admin/products/new?error=${encodeURIComponent(error.message)}`);
  }
  if (typeof productId !== "string") {
    redirect(`/admin/products/new?error=${encodeURIComponent("The database did not return a product ID.")}`);
  }

  revalidatePath("/admin/products");
  redirect("/admin/products?created=1");
}

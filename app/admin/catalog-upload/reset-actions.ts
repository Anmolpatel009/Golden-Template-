"use server";

import { revalidatePath } from "next/cache";
import { getAdminUser } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export type CatalogResetSnapshot = {
  products: number;
  categories: number;
  subcategories: number;
  category_banners: number;
  storefront_nav_cards: number;
  product_images: number;
  inventory: number;
  inventory_adjustments: number;
  linked_order_items: number;
  product_image_storage_objects: number;
};

type ResetRpcResult = {
  products_deleted?: number;
  categories_deleted?: number;
  subcategories_deleted?: number;
  category_banners_deleted?: number;
  storefront_nav_cards_deleted?: number;
  product_images_deleted?: number;
  inventory_rows_deleted?: number;
  inventory_adjustments_deleted?: number;
  order_item_snapshots_preserved?: number;
  product_image_storage_objects_reviewed?: number;
  product_image_storage_objects_deleted?: number;
};

const SNAPSHOT_KEYS: Array<keyof CatalogResetSnapshot> = [
  "products",
  "categories",
  "subcategories",
  "category_banners",
  "storefront_nav_cards",
  "product_images",
  "inventory",
  "inventory_adjustments",
  "linked_order_items",
  "product_image_storage_objects",
];

function asCount(value: unknown): number | null {
  if (typeof value !== "number") return null;
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function parseSnapshot(value: unknown): CatalogResetSnapshot | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const result: Partial<CatalogResetSnapshot> = {};

  for (const key of SNAPSHOT_KEYS) {
    const count = asCount(record[key]);
    if (count === null) return null;
    result[key] = count;
  }

  return result as CatalogResetSnapshot;
}

async function listProductImageStoragePaths(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<string[]> {
  const bucket = supabase.storage.from("product-images");
  const pendingFolders = [""];
  const visitedFolders = new Set<string>();
  const paths = new Set<string>();
  const pageSize = 100;

  while (pendingFolders.length > 0) {
    const folder = pendingFolders.pop() ?? "";
    if (visitedFolders.has(folder)) continue;
    visitedFolders.add(folder);

    if (visitedFolders.size > 10000) {
      throw new Error("The product-images bucket contains too many folders to safely enumerate.");
    }

    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await bucket.list(folder, {
        limit: pageSize,
        offset,
        sortBy: { column: "name", order: "asc" },
      });

      if (error) throw new Error(error.message);
      const entries = data ?? [];

      for (const entry of entries) {
        const name = typeof entry.name === "string" ? entry.name : "";
        if (!name || name === "." || name === "..") continue;
        const path = folder ? `${folder}/${name}` : name;
        const metadata = (entry as { metadata?: unknown }).metadata;
        const id = (entry as { id?: string | null }).id;
        const isFile = Boolean(id) || (metadata !== null && metadata !== undefined);

        if (isFile) paths.add(path);
        else pendingFolders.push(path);
      }

      if (entries.length < pageSize) break;
    }
  }

  return [...paths].sort();
}

export async function getCatalogResetPreview(): Promise<{
  snapshot?: CatalogResetSnapshot;
  error?: string;
}> {
  try {
    const user = await getAdminUser();
    if (!user) return { error: "Your admin session is no longer valid. Sign in again." };

    const supabase = await createClient();
    const { data, error } = await supabase.rpc("admin_catalog_reset_preview");
    if (error) return { error: `Could not inspect the catalogue. ${error.message}` };

    const snapshot = parseSnapshot(data);
    if (!snapshot) {
      return {
        error: "The database returned an incomplete catalogue preview. Apply the Catalogue Reset V1.2 SQL migration, reload the Supabase schema cache, and try again.",
      };
    }
    return { snapshot };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not inspect the catalogue." };
  }
}

export async function resetCatalog(
  confirmation: string,
  expected: CatalogResetSnapshot,
): Promise<{
  success?: boolean;
  deleted?: ResetRpcResult;
  storageWarning?: string;
  error?: string;
}> {
  try {
    const user = await getAdminUser();
    if (!user) return { error: "Your admin session is no longer valid. Sign in again." };
    if (confirmation !== "CLEAR CATALOG") {
      return { error: 'Type "CLEAR CATALOG" exactly to confirm this reset.' };
    }

    if (!expected || SNAPSHOT_KEYS.some((key) =>
      !Number.isSafeInteger(expected[key]) || expected[key] < 0
    )) {
      return { error: "The review counts are invalid. Refresh the preview before resetting." };
    }

    const supabase = await createClient();

    // Enumerate the dedicated product-images bucket BEFORE changing the database.
    // If Storage list access is unavailable or the object count changed after
    // review, abort here so no relational catalogue records are removed.
    let reviewedStoragePaths: string[];
    try {
      reviewedStoragePaths = await listProductImageStoragePaths(supabase);
    } catch (storageError) {
      return {
        error: `Could not verify the product-images bucket, so the catalogue was not reset. ${storageError instanceof Error ? storageError.message : "Storage listing failed."}`,
      };
    }
    if (reviewedStoragePaths.length !== expected.product_image_storage_objects) {
      return {
        error: `The product-images bucket changed after review (reviewed ${expected.product_image_storage_objects}, found ${reviewedStoragePaths.length}). Nothing was reset; review the catalogue again.`,
      };
    }

    const { data, error } = await supabase.rpc("admin_reset_catalog", {
      p_expected_products: expected.products,
      p_expected_categories: expected.categories,
      p_expected_subcategories: expected.subcategories,
      p_expected_category_banners: expected.category_banners,
      p_expected_storefront_nav_cards: expected.storefront_nav_cards,
      p_expected_product_images: expected.product_images,
      p_expected_inventory: expected.inventory,
      p_expected_inventory_adjustments: expected.inventory_adjustments,
      p_expected_linked_order_items: expected.linked_order_items,
      p_expected_product_image_storage_objects: expected.product_image_storage_objects,
      p_confirmation: confirmation,
    });
    if (error) return { error: `The catalogue was not reset. ${error.message}` };
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return { error: "The database returned an unexpected reset response. Refresh the page and verify the catalogue." };
    }

    const deleted = data as ResetRpcResult;
    const storageWarnings: string[] = [];
    const storageObjectsReviewed = reviewedStoragePaths.length;
    let storageObjectsDeleted = 0;

    // The database transaction has now succeeded. Remove exactly the files
    // enumerated before the transaction; any later upload is left untouched.
    for (let offset = 0; offset < reviewedStoragePaths.length; offset += 100) {
      const batch = reviewedStoragePaths.slice(offset, offset + 100);
      const { error: storageError } = await supabase.storage.from("product-images").remove(batch);
      if (storageError) storageWarnings.push(storageError.message);
    }

    try {
      const remaining = await listProductImageStoragePaths(supabase);
      storageObjectsDeleted = Math.max(0, storageObjectsReviewed - remaining.length);
      if (remaining.length > 0) {
        storageWarnings.push(`${remaining.length} object(s) remain in the product-images bucket after cleanup.`);
      }
    } catch (storageError) {
      storageWarnings.push(
        storageError instanceof Error ? storageError.message : "Could not verify product-image Storage cleanup.",
      );
    }

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/shop/[category]", "page");
    revalidatePath("/products/[slug]", "page");
    revalidatePath("/admin/products");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/inventory");
    revalidatePath("/admin/catalog-upload");

    return {
      success: true,
      deleted: {
        ...deleted,
        product_image_storage_objects_reviewed: storageObjectsReviewed,
        product_image_storage_objects_deleted: storageObjectsDeleted,
      },
      storageWarning: storageWarnings.length
        ? `Catalogue database records were cleared, but product-image storage cleanup needs attention: ${storageWarnings.join("; ")}`
        : undefined,
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unexpected catalogue reset error." };
  }
}

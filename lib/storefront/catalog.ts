import { createClient } from "@/lib/supabase/server";

export type StorefrontImage = {
  id: string;
  image_url: string;
  alt_text: string | null;
  display_order: number | null;
};

export type StorefrontCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
};

export type StorefrontProduct = {
  id: string;
  category_id: string | null;
  subcategory_id: string | null;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  sku: string | null;
  minimum_order_quantity: number;
  display_order: number;
  images: StorefrontImage[];
  category_name: string | null;
  category_slug: string | null;
  available_quantity: number;
};

type ProductImageRow = {
  id: string;
  image_url: string;
  alt_text: string | null;
  display_order: number | null;
};

type InventoryRow = {
  quantity: number;
  reserved_quantity: number;
};

type ProductRow = {
  id: string;
  category_id: string | null;
  subcategory_id: string | null;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  price: number | string;
  compare_at_price: number | string | null;
  sku: string | null;
  minimum_order_quantity: number | null;
  display_order: number | null;
  product_images: ProductImageRow[] | null;
  inventory: InventoryRow | InventoryRow[] | null;
};

function firstRelation<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function mapProduct(
  row: ProductRow,
  categoryById: Map<string, StorefrontCategory>,
): StorefrontProduct {
  const inventory = firstRelation(row.inventory);
  const images = [...(row.product_images ?? [])].sort(
    (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0),
  );
  const category = row.category_id
    ? categoryById.get(row.category_id) ?? null
    : null;

  return {
    id: row.id,
    category_id: row.category_id,
    subcategory_id: row.subcategory_id,
    name: row.name,
    slug: row.slug,
    short_description: row.short_description,
    description: row.description,
    price: Number(row.price),
    compare_at_price:
      row.compare_at_price === null ? null : Number(row.compare_at_price),
    sku: row.sku,
    minimum_order_quantity: Math.max(1, row.minimum_order_quantity ?? 1),
    display_order: row.display_order ?? 0,
    images,
    category_name: category?.name ?? null,
    category_slug: category?.slug ?? null,
    available_quantity: inventory
      ? Math.max(0, inventory.quantity - inventory.reserved_quantity)
      : 0,
  };
}

const PRODUCT_SELECT = `
  id,
  category_id,
  subcategory_id,
  name,
  slug,
  short_description,
  description,
  price,
  compare_at_price,
  sku,
  minimum_order_quantity,
  display_order,
  inventory ( quantity, reserved_quantity ),
  product_images ( id, image_url, alt_text, display_order )
`;

export async function getStorefrontCategories(): Promise<StorefrontCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, image_url")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    console.error(`Storefront categories could not be loaded: ${error.message}`);
    return [];
  }

  return (data ?? []) as StorefrontCategory[];
}

export async function getStorefrontProducts(options?: {
  categoryId?: string;
  limit?: number;
}): Promise<StorefrontProduct[]> {
  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (options?.categoryId) query = query.eq("category_id", options.categoryId);
  if (options?.limit) query = query.limit(Math.min(Math.max(options.limit, 1), 100));

  const [{ data, error }, categories] = await Promise.all([
    query,
    getStorefrontCategories(),
  ]);

  if (error) {
    console.error(`Storefront products could not be loaded: ${error.message}`);
    return [];
  }

  const categoryById = new Map(categories.map((category) => [category.id, category]));
  return ((data ?? []) as unknown as ProductRow[]).map((row) =>
    mapProduct(row, categoryById),
  );
}

export async function getStorefrontProductBySlug(
  slug: string,
): Promise<StorefrontProduct | null> {
  const supabase = await createClient();
  const [{ data, error }, categories] = await Promise.all([
    supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle(),
    getStorefrontCategories(),
  ]);

  if (error) {
    console.error(`Storefront product could not be loaded: ${error.message}`);
    return null;
  }
  if (!data) return null;

  const categoryById = new Map(categories.map((category) => [category.id, category]));
  return mapProduct(data as unknown as ProductRow, categoryById);
}

export async function getStorefrontCategoryBySlug(
  slug: string,
): Promise<StorefrontCategory | null> {
  const categories = await getStorefrontCategories();
  return categories.find((category) => category.slug === slug) ?? null;
}

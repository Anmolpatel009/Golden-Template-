import { createClient } from "@/lib/supabase/server";

export type ProductCatalogFilters = {
  search?: string;
  categoryId?: string;
  subcategoryId?: string;
  status?: "all" | "active" | "inactive";
  page?: number;
  pageSize?: number;
};

export async function getAdminProducts(filters: ProductCatalogFilters = {}) {
  const supabase = await createClient();
  const pageSize = Math.min(Math.max(filters.pageSize ?? 25, 1), 100);
  const page = Math.max(filters.page ?? 1, 1);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("products")
    .select(
      `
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
        is_active,
        display_order,
        category_display_order,
        minimum_order_quantity,
        created_at,
        updated_at,
        inventory (
          quantity,
          reserved_quantity,
          low_stock_threshold
        ),
        product_images (
          id,
          image_url,
          alt_text,
          display_order
        )
      `,
      { count: "exact" },
    );

  const search = filters.search?.trim();
  if (search) {
    const safeSearch = search
      .replace(/[\\%_]/g, (value) => `\\${value}`)
      .replace(/,/g, "\\,");
    query = query.or(`name.ilike.%${safeSearch}%,sku.ilike.%${safeSearch}%`);
  }

  if (filters.categoryId) query = query.eq("category_id", filters.categoryId);
  if (filters.subcategoryId) query = query.eq("subcategory_id", filters.subcategoryId);
  if (filters.status === "active") query = query.eq("is_active", true);
  if (filters.status === "inactive") query = query.eq("is_active", false);

  const { data, error, count } = await query
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) throw new Error(`Failed to load products: ${error.message}`);
  return { products: data ?? [], total: count ?? 0, page, pageSize };
}

export async function getAdminCategories() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, is_active")
    .order("name", { ascending: true });

  if (error) throw new Error(`Failed to load categories: ${error.message}`);
  return data ?? [];
}

export async function getAdminSubcategories() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subcategories")
    .select("id, category_id, name, slug, is_active, display_order")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw new Error(`Failed to load subcategories: ${error.message}`);
  return data ?? [];
}

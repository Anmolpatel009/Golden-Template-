import { createClient } from "@/lib/supabase/server";

export type CategoryFilters = {
  search?: string;
  status?: "all" | "active" | "inactive";
};

export async function getAdminCategories(filters: CategoryFilters = {}) {
  const supabase = await createClient();
  let query = supabase
    .from("categories")
    .select("id, name, slug, description, image_url, is_active, created_at, updated_at")
    .order("name", { ascending: true });

  const search = filters.search?.trim();
  if (search) {
    const safeSearch = search.replace(/[\\%_]/g, (value) => `\\${value}`).replace(/,/g, "\\,");
    query = query.or(`name.ilike.%${safeSearch}%,slug.ilike.%${safeSearch}%`);
  }

  if (filters.status === "active") query = query.eq("is_active", true);
  if (filters.status === "inactive") query = query.eq("is_active", false);

  const { data, error } = await query;
  if (error) throw new Error(`Failed to load categories: ${error.message}`);
  return data ?? [];
}

export async function getAdminSubcategories(categoryId?: string) {
  const supabase = await createClient();
  let query = supabase
    .from("subcategories")
    .select("id, category_id, name, slug, description, display_order, is_active, created_at, updated_at")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (categoryId) query = query.eq("category_id", categoryId);

  const { data, error } = await query;
  if (error) throw new Error(`Failed to load subcategories: ${error.message}`);
  return data ?? [];
}

export async function getAdminCategory(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, image_url, is_active, created_at, updated_at")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Failed to load category: ${error.message}`);
  return data;
}

export async function getAdminSubcategory(categoryId: string, subcategoryId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subcategories")
    .select("id, category_id, name, slug, description, display_order, is_active, created_at, updated_at")
    .eq("category_id", categoryId)
    .eq("id", subcategoryId)
    .maybeSingle();

  if (error) throw new Error(`Failed to load subcategory: ${error.message}`);
  return data;
}

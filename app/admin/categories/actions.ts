"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function validSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function requireAdmin(nextPath: string): Promise<unknown> {
  return getAdminUser().then((user) => {
    if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
    return user;
  });
}

function parseCategory(formData: FormData, errorPath: string) {
  const name = field(formData, "name");
  const slug = field(formData, "slug").toLowerCase();
  const description = field(formData, "description");
  const imageUrl = field(formData, "image_url");
  const isActive = formData.get("is_active") === "true";

  if (!name || name.length > 120) fail(errorPath, "Category name is required and must be 120 characters or fewer.");
  if (!validSlug(slug) || slug.length > 140) fail(errorPath, "Use a URL-safe slug containing lowercase letters, numbers and single hyphens.");
  if (description.length > 5000) fail(errorPath, "Description must be 5,000 characters or fewer.");

  let normalizedImageUrl: string | null = null;
  if (imageUrl) {
    try {
      const parsed = new URL(imageUrl);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("invalid protocol");
      normalizedImageUrl = parsed.toString();
    } catch {
      fail(errorPath, "Image URL must be a valid HTTP or HTTPS URL.");
    }
  }

  return {
    name,
    slug,
    description: description || null,
    image_url: normalizedImageUrl,
    is_active: isActive,
    updated_at: new Date().toISOString(),
  };
}

function parseSubcategory(formData: FormData) {
  const name = field(formData, "name");
  const slug = field(formData, "slug").toLowerCase();
  const description = field(formData, "description");
  const displayOrderRaw = field(formData, "display_order");
  const displayOrder = displayOrderRaw === "" ? 0 : Number(displayOrderRaw);
  const isActive = formData.get("is_active") === "true";

  if (!name || name.length > 120) throw new Error("Subcategory name is required and must be 120 characters or fewer.");
  if (!validSlug(slug) || slug.length > 140) throw new Error("Use a URL-safe slug containing lowercase letters, numbers and single hyphens.");
  if (description.length > 5000) throw new Error("Description must be 5,000 characters or fewer.");
  if (!Number.isSafeInteger(displayOrder) || displayOrder < 0 || displayOrder > 2147483647) throw new Error("Display order must be a non-negative whole number.");

  return {
    name,
    slug,
    description: description || null,
    display_order: displayOrder,
    is_active: isActive,
    updated_at: new Date().toISOString(),
  };
}

function databaseMessage(error: { code?: string; message: string }, kind: "category" | "subcategory"): string {
  if (error.code === "23505") {
    return kind === "category"
      ? "That category slug is already in use. Choose another slug."
      : "That subcategory slug is already used in this category. Choose another slug.";
  }
  if (error.code === "23503") return "This record is still linked to other catalogue data and cannot be changed that way.";
  return error.message;
}

export async function createCategory(formData: FormData): Promise<void> {
  await requireAdmin("/admin/categories/new");
  const payload = parseCategory(formData, "/admin/categories/new");
  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert(payload);
  if (error) fail("/admin/categories/new", databaseMessage(error, "category"));

  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
  redirect("/admin/categories?created=1");
}

export async function updateCategory(id: string, formData: FormData): Promise<void> {
  const categoryPath = `/admin/categories/${id}`;
  await requireAdmin(categoryPath);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    fail("/admin/categories", "Invalid category ID.");
  }

  const payload = parseCategory(formData, categoryPath);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .update(payload)
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) fail(categoryPath, databaseMessage(error, "category"));
  if (!data) fail("/admin/categories", "Category not found or access was denied.");

  revalidatePath("/admin/categories");
  revalidatePath(categoryPath);
  revalidatePath("/admin/products");
  redirect("/admin/categories?updated=1");
}

export async function createSubcategory(categoryId: string, formData: FormData): Promise<void> {
  const newPath = `/admin/categories/${categoryId}/subcategories/new`;
  await requireAdmin(newPath);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(categoryId)) {
    fail("/admin/categories", "Invalid category ID.");
  }

  let payload: ReturnType<typeof parseSubcategory>;
  try {
    payload = parseSubcategory(formData);
  } catch (error) {
    fail(newPath, error instanceof Error ? error.message : "Invalid subcategory details.");
  }

  const supabase = await createClient();
  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("id")
    .eq("id", categoryId)
    .maybeSingle();
  if (categoryError) fail(newPath, categoryError.message);
  if (!category) fail("/admin/categories", "Parent category was not found.");

  const { error } = await supabase.from("subcategories").insert({
    ...payload,
    category_id: categoryId,
  });
  if (error) fail(newPath, databaseMessage(error, "subcategory"));

  revalidatePath("/admin/categories");
  revalidatePath(`/admin/categories/${categoryId}`);
  revalidatePath("/admin/products");
  redirect(`/admin/categories/${categoryId}?subcategoryCreated=1`);
}

export async function updateSubcategory(
  categoryId: string,
  subcategoryId: string,
  formData: FormData,
): Promise<void> {
  const editPath = `/admin/categories/${categoryId}/subcategories/${subcategoryId}`;
  await requireAdmin(editPath);
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidPattern.test(categoryId) || !uuidPattern.test(subcategoryId)) {
    fail("/admin/categories", "Invalid category or subcategory ID.");
  }

  let payload: ReturnType<typeof parseSubcategory>;
  try {
    payload = parseSubcategory(formData);
  } catch (error) {
    fail(editPath, error instanceof Error ? error.message : "Invalid subcategory details.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subcategories")
    .update(payload)
    .eq("id", subcategoryId)
    .eq("category_id", categoryId)
    .select("id")
    .maybeSingle();

  if (error) fail(editPath, databaseMessage(error, "subcategory"));
  if (!data) fail("/admin/categories", "Subcategory not found or access was denied.");

  revalidatePath("/admin/categories");
  revalidatePath(`/admin/categories/${categoryId}`);
  revalidatePath(editPath);
  revalidatePath("/admin/products");
  redirect(`/admin/categories/${categoryId}?subcategoryUpdated=1`);
}

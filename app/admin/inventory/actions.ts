"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_INT32 = 2147483647;

function textField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function fail(productId: string, message: string): never {
  redirect(`/admin/inventory/${productId}?error=${encodeURIComponent(message)}`);
}

async function requireAdmin(productId: string): Promise<void> {
  const user = await getAdminUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/admin/inventory/${productId}`)}`);
}

export async function adjustInventory(formData: FormData): Promise<void> {
  const productId = textField(formData, "product_id");
  if (!UUID_PATTERN.test(productId)) redirect("/admin/inventory?error=Invalid%20product%20ID.");
  await requireAdmin(productId);

  const rawChange = textField(formData, "quantity_change");
  const quantityChange = Number(rawChange);
  const reason = textField(formData, "reason");

  if (!rawChange || !Number.isSafeInteger(quantityChange) || quantityChange === 0 || Math.abs(quantityChange) > MAX_INT32) {
    fail(productId, "Enter a non-zero whole-number stock adjustment within the supported range.");
  }
  if (!reason || reason.length > 500) {
    fail(productId, "A reason is required and must be 500 characters or fewer.");
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("adjust_inventory", {
    p_product_id: productId,
    p_quantity_change: quantityChange,
    p_reason: reason,
  });

  if (error) fail(productId, error.message);

  revalidatePath("/admin/inventory");
  revalidatePath(`/admin/inventory/${productId}`);
  revalidatePath("/admin/products");
  redirect(`/admin/inventory/${productId}?adjusted=1`);
}

export async function updateLowStockThreshold(formData: FormData): Promise<void> {
  const productId = textField(formData, "product_id");
  if (!UUID_PATTERN.test(productId)) redirect("/admin/inventory?error=Invalid%20product%20ID.");
  await requireAdmin(productId);

  const rawThreshold = textField(formData, "low_stock_threshold");
  const threshold = Number(rawThreshold);
  if (!rawThreshold || !Number.isSafeInteger(threshold) || threshold < 0 || threshold > MAX_INT32) {
    fail(productId, "Low-stock threshold must be a non-negative whole number.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inventory")
    .update({ low_stock_threshold: threshold, updated_at: new Date().toISOString() })
    .eq("product_id", productId)
    .select("product_id")
    .maybeSingle();

  if (error) fail(productId, error.message);
  if (!data) fail(productId, "Inventory record not found. Initialize it before changing the threshold.");

  revalidatePath("/admin/inventory");
  revalidatePath(`/admin/inventory/${productId}`);
  revalidatePath("/admin/products");
  redirect(`/admin/inventory/${productId}?threshold=1`);
}

export async function initializeInventoryRecord(formData: FormData): Promise<void> {
  const productId = textField(formData, "product_id");
  if (!UUID_PATTERN.test(productId)) redirect("/admin/inventory?error=Invalid%20product%20ID.");
  await requireAdmin(productId);

  const supabase = await createClient();
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("id", productId)
    .maybeSingle();

  if (productError) fail(productId, productError.message);
  if (!product) fail(productId, "Product not found.");

  const { error } = await supabase.from("inventory").insert({
    product_id: productId,
    quantity: 0,
    reserved_quantity: 0,
    low_stock_threshold: 10,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    if (error.code === "23505") fail(productId, "An inventory record already exists. Refresh the page.");
    fail(productId, error.message);
  }

  revalidatePath("/admin/inventory");
  revalidatePath(`/admin/inventory/${productId}`);
  redirect(`/admin/inventory/${productId}?initialized=1`);
}

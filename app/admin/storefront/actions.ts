"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { normalizeStorefrontConfig, type StorefrontConfig } from "@/lib/storefront/config-types";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error("Administrator sign-in is required.");

  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");
  if (adminError || isAdmin !== true) throw new Error("Administrator permission is required.");
  return { supabase, user };
}

export async function getStorefrontDraftAction() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("gt_storefront_config_drafts")
    .select("config, updated_at")
    .eq("id", true)
    .maybeSingle();

  if (error) throw new Error(`Unable to load storefront draft: ${error.message}`);
  return {
    config: normalizeStorefrontConfig(data?.config),
    updatedAt: data?.updated_at ?? null,
  };
}

export async function saveStorefrontDraftAction(configInput: StorefrontConfig) {
  const { supabase, user } = await requireAdmin();
  const config = normalizeStorefrontConfig(configInput);

  const { error } = await supabase
    .from("gt_storefront_config_drafts")
    .upsert(
      {
        id: true,
        config,
        updated_by: user.id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

  if (error) throw new Error(`Unable to save storefront draft: ${error.message}`);
  revalidatePath("/admin/storefront");
  return { success: true, message: "Draft saved. Your live storefront is unchanged." };
}

export async function publishStorefrontDraftAction() {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("gt_publish_storefront_config");
  if (error) throw new Error(`Unable to publish storefront: ${error.message}`);

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/storefront");
  return { success: true, message: "Storefront configuration published." };
}

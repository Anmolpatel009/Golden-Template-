import "server-only";

import { createClient } from "@/lib/supabase/server";
import {
  DEFAULT_STOREFRONT_CONFIG,
  normalizeStorefrontConfig,
  type StorefrontConfig,
} from "@/lib/storefront/config-types";

export async function getPublishedStorefrontConfig(): Promise<StorefrontConfig> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("gt_storefront_config_published")
      .select("config")
      .eq("id", true)
      .maybeSingle();

    if (error || !data?.config) return DEFAULT_STOREFRONT_CONFIG;
    return normalizeStorefrontConfig(data.config);
  } catch {
    // Before the migration is applied, the master theme remains usable with defaults.
    return DEFAULT_STOREFRONT_CONFIG;
  }
}

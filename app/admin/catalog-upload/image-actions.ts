"use server";

import { revalidatePath } from "next/cache";
import { getAdminUser } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

type CatalogImageInput = {
  path: string;
  displayOrder: number;
};

type SaveCatalogImagesInput = {
  productId: string;
  images: CatalogImageInput[];
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const IMAGE_PATH_PATTERN = /^products\/[0-9a-f-]{36}\/[1-4]-[0-9a-f]{64}\.(?:jpg|png|webp|gif)$/i;

/**
 * Saves public Storage URLs for images already uploaded by the authenticated
 * admin to the product-images bucket. The browser never receives privileged
 * credentials; both Storage and table writes are protected by admin RLS.
 */
export async function saveCatalogProductImages(
  input: SaveCatalogImagesInput,
): Promise<{ saved?: number; error?: string }> {
  try {
    const user = await getAdminUser();
    if (!user) return { error: "Your admin session is no longer valid. Sign in again." };

    if (!input || !UUID_PATTERN.test(input.productId)) {
      return { error: "A valid product ID is required for image assignment." };
    }

    if (!Array.isArray(input.images) || input.images.length < 1 || input.images.length > 4) {
      return { error: "Save between one and four product images at a time." };
    }

    const paths = new Set<string>();
    const displayOrders = new Set<number>();
    for (const image of input.images) {
      if (!image || typeof image.path !== "string" || !IMAGE_PATH_PATTERN.test(image.path)) {
        return { error: "An image path is invalid. Re-upload the affected image and try again." };
      }
      if (!image.path.startsWith(`products/${input.productId}/`)) {
        return { error: "An image path does not belong to the selected product." };
      }
      if (!Number.isInteger(image.displayOrder) || image.displayOrder < 0 || image.displayOrder > 3) {
        return { error: "Image display order must be between 1 and 4." };
      }
      if (!image.path.includes(`/${image.displayOrder + 1}-`)) {
        return { error: "An image path does not match its selected display position." };
      }
      if (paths.has(image.path) || displayOrders.has(image.displayOrder)) {
        return { error: "Duplicate image paths or display positions were supplied." };
      }
      paths.add(image.path);
      displayOrders.add(image.displayOrder);
    }

    const supabase = await createClient();
    const { data: product, error: productError } = await supabase
      .from("products")
      .select("id, name")
      .eq("id", input.productId)
      .maybeSingle();

    if (productError) return { error: `Could not verify the imported product: ${productError.message}` };
    if (!product) return { error: "The imported product could not be found. Its images were not attached." };

    const { data: existingImages, error: existingError } = await supabase
      .from("product_images")
      .select("id, image_url, display_order")
      .eq("product_id", input.productId);

    if (existingError) return { error: `Could not check existing product images: ${existingError.message}` };
    const existingRows = existingImages ?? [];
    const requestedRows = input.images.map((image) => {
      const { data } = supabase.storage.from("product-images").getPublicUrl(image.path);
      return {
        product_id: input.productId,
        image_url: data.publicUrl,
        alt_text: `${product.name} - image ${image.displayOrder + 1}`,
        display_order: image.displayOrder,
      };
    });

    // Idempotency: if a previous request saved the same deterministic Storage
    // path but its response was interrupted, do not insert a duplicate row.
    const rowsToInsert = requestedRows.filter((requested) => {
      const existingMatch = existingRows.find((existing) => existing.image_url === requested.image_url);
      return !existingMatch;
    });
    for (const requested of requestedRows) {
      const existingMatch = existingRows.find((existing) => existing.image_url === requested.image_url);
      if (existingMatch && existingMatch.display_order !== requested.display_order) {
        return { error: "This image is already linked at a different position. Refresh the product and try again." };
      }
      const orderOwner = existingRows.find((existing) => existing.display_order === requested.display_order && existing.image_url !== requested.image_url);
      if (orderOwner) return { error: "An image display position is already occupied. Refresh the product and try again." };
    }

    if (existingRows.length + rowsToInsert.length > 4) {
      return { error: "This product already has images assigned. The four-image limit would be exceeded." };
    }

    if (rowsToInsert.length > 0) {
      const { error: insertError } = await supabase.from("product_images").insert(rowsToInsert);
      if (insertError) return { error: `Images uploaded but could not be linked to the product: ${insertError.message}` };
    }

    revalidatePath("/admin/products");
    revalidatePath("/admin/catalog-upload");
    revalidatePath("/");
    revalidatePath("/shop");

    return { saved: requestedRows.length };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save product image records." };
  }
}

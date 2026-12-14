-- QUICKCOM Catalogue Reset V1.2.1
-- Corrects safe-delete protection by giving every full-table catalogue
-- deletion an explicit, non-null primary-key predicate.
-- This migration replaces only the existing reset RPC. It does not alter
-- application tables, data, import functions, or storefront configuration.

BEGIN;

CREATE OR REPLACE FUNCTION public.admin_reset_catalog(
  p_expected_products integer,
  p_expected_categories integer,
  p_expected_subcategories integer,
  p_expected_category_banners integer,
  p_expected_storefront_nav_cards integer,
  p_expected_product_images integer,
  p_expected_inventory integer,
  p_expected_inventory_adjustments integer,
  p_expected_linked_order_items integer,
  p_expected_product_image_storage_objects integer,
  p_confirmation text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_products integer;
  v_categories integer;
  v_subcategories integer;
  v_category_banners integer;
  v_storefront_nav_cards integer;
  v_product_images integer;
  v_inventory integer;
  v_inventory_adjustments integer;
  v_linked_order_items integer;
  v_product_image_storage_objects integer;
  v_products_deleted integer := 0;
  v_categories_deleted integer := 0;
  v_subcategories_deleted integer := 0;
  v_category_banners_deleted integer := 0;
  v_storefront_nav_cards_deleted integer := 0;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  IF p_confirmation IS DISTINCT FROM 'CLEAR CATALOG' THEN
    RAISE EXCEPTION 'Explicit catalogue-reset confirmation is required' USING ERRCODE = '22023';
  END IF;

  IF p_expected_products IS NULL OR p_expected_products < 0
     OR p_expected_categories IS NULL OR p_expected_categories < 0
     OR p_expected_subcategories IS NULL OR p_expected_subcategories < 0
     OR p_expected_category_banners IS NULL OR p_expected_category_banners < 0
     OR p_expected_storefront_nav_cards IS NULL OR p_expected_storefront_nav_cards < 0
     OR p_expected_product_images IS NULL OR p_expected_product_images < 0
     OR p_expected_inventory IS NULL OR p_expected_inventory < 0
     OR p_expected_inventory_adjustments IS NULL OR p_expected_inventory_adjustments < 0
     OR p_expected_linked_order_items IS NULL OR p_expected_linked_order_items < 0
     OR p_expected_product_image_storage_objects IS NULL OR p_expected_product_image_storage_objects < 0 THEN
    RAISE EXCEPTION 'Catalogue preview counts are invalid. Refresh and try again.' USING ERRCODE = '22023';
  END IF;

  LOCK TABLE
    public.categories,
    public.subcategories,
    public.products,
    public.inventory,
    public.inventory_adjustments,
    public.product_images,
    public.category_banners,
    public.storefront_nav_cards,
    public.order_items,
    storage.objects
  IN SHARE ROW EXCLUSIVE MODE;

  SELECT COUNT(*)::integer INTO v_products FROM public.products;
  SELECT COUNT(*)::integer INTO v_categories FROM public.categories;
  SELECT COUNT(*)::integer INTO v_subcategories FROM public.subcategories;
  SELECT COUNT(*)::integer INTO v_category_banners FROM public.category_banners;
  SELECT COUNT(*)::integer INTO v_storefront_nav_cards
  FROM public.storefront_nav_cards
  WHERE category_id IS NOT NULL OR subcategory_id IS NOT NULL OR product_id IS NOT NULL;
  SELECT COUNT(*)::integer INTO v_product_images FROM public.product_images;
  SELECT COUNT(*)::integer INTO v_inventory FROM public.inventory;
  SELECT COUNT(*)::integer INTO v_inventory_adjustments FROM public.inventory_adjustments;
  SELECT COUNT(*)::integer INTO v_linked_order_items
  FROM public.order_items
  WHERE product_id IS NOT NULL;
  SELECT COUNT(*)::integer INTO v_product_image_storage_objects
  FROM storage.objects
  WHERE bucket_id = 'product-images';

  IF v_products <> p_expected_products
     OR v_categories <> p_expected_categories
     OR v_subcategories <> p_expected_subcategories
     OR v_category_banners <> p_expected_category_banners
     OR v_storefront_nav_cards <> p_expected_storefront_nav_cards
     OR v_product_images <> p_expected_product_images
     OR v_inventory <> p_expected_inventory
     OR v_inventory_adjustments <> p_expected_inventory_adjustments
     OR v_linked_order_items <> p_expected_linked_order_items
     OR v_product_image_storage_objects <> p_expected_product_image_storage_objects THEN
    RAISE EXCEPTION 'The catalogue changed after review. Nothing was deleted; refresh the preview and try again.'
      USING ERRCODE = '40001';
  END IF;

  -- Remove catalogue-linked navigation cards only. Standalone custom cards survive.
  DELETE FROM public.storefront_nav_cards
  WHERE category_id IS NOT NULL OR subcategory_id IS NOT NULL OR product_id IS NOT NULL;
  GET DIAGNOSTICS v_storefront_nav_cards_deleted = ROW_COUNT;

  -- Explicit primary-key predicates are required by the database safe-delete guard.
  DELETE FROM public.category_banners
  WHERE id IS NOT NULL;
  GET DIAGNOSTICS v_category_banners_deleted = ROW_COUNT;

  -- Product cascades remove inventory, adjustments and image metadata.
  -- Historical order items and enquiries survive with nullable product references.
  DELETE FROM public.products
  WHERE id IS NOT NULL;
  GET DIAGNOSTICS v_products_deleted = ROW_COUNT;

  DELETE FROM public.subcategories
  WHERE id IS NOT NULL;
  GET DIAGNOSTICS v_subcategories_deleted = ROW_COUNT;

  DELETE FROM public.categories
  WHERE id IS NOT NULL;
  GET DIAGNOSTICS v_categories_deleted = ROW_COUNT;

  IF EXISTS (SELECT 1 FROM public.products)
     OR EXISTS (SELECT 1 FROM public.subcategories)
     OR EXISTS (SELECT 1 FROM public.categories)
     OR EXISTS (SELECT 1 FROM public.category_banners)
     OR EXISTS (
       SELECT 1 FROM public.storefront_nav_cards
       WHERE category_id IS NOT NULL OR subcategory_id IS NOT NULL OR product_id IS NOT NULL
     )
     OR EXISTS (SELECT 1 FROM public.product_images)
     OR EXISTS (SELECT 1 FROM public.inventory)
     OR EXISTS (SELECT 1 FROM public.inventory_adjustments)
     OR EXISTS (SELECT 1 FROM public.order_items WHERE product_id IS NOT NULL) THEN
    RAISE EXCEPTION 'Catalogue reset verification failed. Transaction rolled back.'
      USING ERRCODE = '40001';
  END IF;

  RETURN jsonb_build_object(
    'products_deleted', v_products_deleted,
    'categories_deleted', v_categories_deleted,
    'subcategories_deleted', v_subcategories_deleted,
    'category_banners_deleted', v_category_banners_deleted,
    'storefront_nav_cards_deleted', v_storefront_nav_cards_deleted,
    'product_images_deleted', v_product_images,
    'inventory_rows_deleted', v_inventory,
    'inventory_adjustments_deleted', v_inventory_adjustments,
    'order_item_snapshots_preserved', v_linked_order_items,
    'product_image_storage_objects_reviewed', v_product_image_storage_objects
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_reset_catalog(
  integer, integer, integer, integer, integer, integer, integer, integer, integer, integer, text
) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.admin_reset_catalog(
  integer, integer, integer, integer, integer, integer, integer, integer, integer, integer, text
) TO authenticated;

COMMIT;

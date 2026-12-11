-- QUICKCOM Catalogue Reset + Automatic Taxonomy Import V1.2
-- Apply to the intended development/staging Supabase project only.
-- This migration preserves the application schema and store configuration.
-- It clears catalogue records and the dedicated product-images bucket only.

BEGIN;

-- Preserve historical order item snapshots while detaching their live product FK.
-- The audit verified product_name, product_sku, quantity, unit_price and line_total
-- exist on order_items, so the historical line remains readable after reset.
ALTER TABLE public.order_items
  ALTER COLUMN product_id DROP NOT NULL;

ALTER TABLE public.order_items
  DROP CONSTRAINT IF EXISTS order_items_product_id_fkey;

ALTER TABLE public.order_items
  ADD CONSTRAINT order_items_product_id_fkey
  FOREIGN KEY (product_id)
  REFERENCES public.products(id)
  ON DELETE SET NULL;

-- Drop the old eight-argument overload before adding the expanded V1.2 signature.
DROP FUNCTION IF EXISTS public.admin_reset_catalog(
  integer, integer, integer, integer, integer, integer, integer, text
);

CREATE OR REPLACE FUNCTION public.admin_catalog_reset_preview()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  RETURN jsonb_build_object(
    'products', (SELECT COUNT(*)::integer FROM public.products),
    'categories', (SELECT COUNT(*)::integer FROM public.categories),
    'subcategories', (SELECT COUNT(*)::integer FROM public.subcategories),
    'category_banners', (SELECT COUNT(*)::integer FROM public.category_banners),
    'storefront_nav_cards', (
      SELECT COUNT(*)::integer
      FROM public.storefront_nav_cards
      WHERE category_id IS NOT NULL
         OR subcategory_id IS NOT NULL
         OR product_id IS NOT NULL
    ),
    'product_images', (SELECT COUNT(*)::integer FROM public.product_images),
    'inventory', (SELECT COUNT(*)::integer FROM public.inventory),
    'inventory_adjustments', (SELECT COUNT(*)::integer FROM public.inventory_adjustments),
    'linked_order_items', (SELECT COUNT(*)::integer FROM public.order_items WHERE product_id IS NOT NULL),
    'product_image_storage_objects', (
      SELECT COUNT(*)::integer
      FROM storage.objects
      WHERE bucket_id = 'product-images'
    )
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_catalog_reset_preview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_catalog_reset_preview() TO authenticated;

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

  DELETE FROM public.category_banners;
  GET DIAGNOSTICS v_category_banners_deleted = ROW_COUNT;

  -- Product cascades remove inventory, adjustments and image metadata.
  -- Order items and bulk enquiries survive; their product references become NULL.
  DELETE FROM public.products;
  GET DIAGNOSTICS v_products_deleted = ROW_COUNT;

  DELETE FROM public.subcategories;
  GET DIAGNOSTICS v_subcategories_deleted = ROW_COUNT;

  DELETE FROM public.categories;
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

-- Import V2: create/reuse taxonomy names automatically inside each successful
-- row's subtransaction. A failed product row also rolls back taxonomy it made.
CREATE OR REPLACE FUNCTION public.admin_import_products_batch(p_rows jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_item jsonb;
  v_results jsonb := '[]'::jsonb;
  v_source_row integer;
  v_product_id uuid;
  v_sku text;
  v_category_name text;
  v_category_slug text;
  v_subcategory_name text;
  v_subcategory_slug text;
  v_category_id uuid;
  v_subcategory_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;
  IF p_rows IS NULL OR jsonb_typeof(p_rows) <> 'array' THEN
    RAISE EXCEPTION 'Import rows must be supplied as a JSON array' USING ERRCODE = '22023';
  END IF;
  IF jsonb_array_length(p_rows) < 1 OR jsonb_array_length(p_rows) > 250 THEN
    RAISE EXCEPTION 'An import must contain between 1 and 250 rows' USING ERRCODE = '22023';
  END IF;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_rows)
  LOOP
    v_source_row := NULL;
    v_product_id := NULL;
    v_sku := NULL;
    v_category_name := NULL;
    v_category_slug := NULL;
    v_subcategory_name := NULL;
    v_subcategory_slug := NULL;
    v_category_id := NULL;
    v_subcategory_id := NULL;

    BEGIN
      IF jsonb_typeof(v_item) <> 'object' THEN
        RAISE EXCEPTION 'Import row must be an object' USING ERRCODE = '22023';
      END IF;

      v_source_row := NULLIF(v_item ->> 'source_row', '')::integer;
      IF v_source_row IS NULL OR v_source_row < 1 THEN
        RAISE EXCEPTION 'Source row number is invalid' USING ERRCODE = '22023';
      END IF;

      v_sku := NULLIF(BTRIM(v_item ->> 'sku'), '');
      IF v_sku IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.products AS p
        WHERE LOWER(BTRIM(p.sku)) = LOWER(v_sku)
      ) THEN
        RAISE EXCEPTION 'SKU already exists: %', v_sku USING ERRCODE = '23505';
      END IF;

      v_category_name := NULLIF(BTRIM(v_item ->> 'category_name'), '');
      v_category_slug := NULLIF(LOWER(BTRIM(v_item ->> 'category_slug')), '');
      v_subcategory_name := NULLIF(BTRIM(v_item ->> 'subcategory_name'), '');
      v_subcategory_slug := NULLIF(LOWER(BTRIM(v_item ->> 'subcategory_slug')), '');

      IF v_category_name IS NOT NULL THEN
        IF v_category_slug IS NULL THEN
          RAISE EXCEPTION 'Category name cannot be converted to a valid slug' USING ERRCODE = '22023';
        END IF;

        SELECT c.id
        INTO v_category_id
        FROM public.categories AS c
        WHERE LOWER(BTRIM(c.name)) = LOWER(v_category_name)
           OR LOWER(c.slug) = v_category_slug
        ORDER BY CASE WHEN LOWER(BTRIM(c.name)) = LOWER(v_category_name) THEN 0 ELSE 1 END
        LIMIT 1
        FOR UPDATE;

        IF v_category_id IS NULL THEN
          INSERT INTO public.categories (name, slug, is_active)
          VALUES (v_category_name, v_category_slug, TRUE)
          ON CONFLICT (slug) DO UPDATE
            SET is_active = TRUE, updated_at = now()
          RETURNING id INTO v_category_id;
        ELSE
          UPDATE public.categories
          SET is_active = TRUE, updated_at = now()
          WHERE id = v_category_id AND is_active = FALSE;
        END IF;
      END IF;

      IF v_subcategory_name IS NOT NULL THEN
        IF v_category_id IS NULL THEN
          RAISE EXCEPTION 'A subcategory requires a parent category' USING ERRCODE = '22023';
        END IF;
        IF v_subcategory_slug IS NULL THEN
          RAISE EXCEPTION 'Subcategory name cannot be converted to a valid slug' USING ERRCODE = '22023';
        END IF;

        SELECT s.id
        INTO v_subcategory_id
        FROM public.subcategories AS s
        WHERE s.category_id = v_category_id
          AND (
            LOWER(BTRIM(s.name)) = LOWER(v_subcategory_name)
            OR LOWER(s.slug) = v_subcategory_slug
          )
        ORDER BY CASE WHEN LOWER(BTRIM(s.name)) = LOWER(v_subcategory_name) THEN 0 ELSE 1 END
        LIMIT 1
        FOR UPDATE;

        IF v_subcategory_id IS NULL THEN
          INSERT INTO public.subcategories (category_id, name, slug, is_active)
          VALUES (v_category_id, v_subcategory_name, v_subcategory_slug, TRUE)
          ON CONFLICT (category_id, slug) DO UPDATE
            SET is_active = TRUE, updated_at = now()
          RETURNING id INTO v_subcategory_id;
        ELSE
          UPDATE public.subcategories
          SET is_active = TRUE, updated_at = now()
          WHERE id = v_subcategory_id AND is_active = FALSE;
        END IF;
      END IF;

      v_product_id := public.admin_create_product_with_inventory(
        v_category_id,
        v_subcategory_id,
        v_item ->> 'name',
        v_item ->> 'slug',
        NULLIF(v_item ->> 'description', ''),
        NULLIF(v_item ->> 'short_description', ''),
        (v_item ->> 'price')::numeric,
        NULLIF(v_item ->> 'compare_at_price', '')::numeric,
        v_sku,
        (v_item ->> 'is_active')::boolean,
        (v_item ->> 'quantity')::integer,
        (v_item ->> 'minimum_order_quantity')::integer,
        (v_item ->> 'low_stock_threshold')::integer
      );

      v_results := v_results || jsonb_build_array(jsonb_build_object(
        'source_row', v_source_row,
        'status', 'created',
        'product_id', v_product_id,
        'message', 'Product, inventory and required taxonomy are ready.'
      ));
    EXCEPTION WHEN OTHERS THEN
      v_results := v_results || jsonb_build_array(jsonb_build_object(
        'source_row', COALESCE(v_source_row, 0),
        'status', 'failed',
        'product_id', NULL,
        'message', LEFT(SQLERRM, 400)
      ));
    END;
  END LOOP;

  RETURN v_results;
END;
$function$;

COMMENT ON FUNCTION public.admin_import_products_batch(jsonb)
IS 'Admin-only catalogue import. Creates or reuses categories and subcategories per successful row, then atomically creates product and inventory with row-level results.';

REVOKE ALL ON FUNCTION public.admin_import_products_batch(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_import_products_batch(jsonb) TO authenticated;
NOTIFY pgrst, 'reload schema';

COMMIT;

-- Catalog Upload V1. Requires the Product Management prerequisite migration
-- that defines public.admin_create_product_with_inventory(...).
BEGIN;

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

      v_product_id := public.admin_create_product_with_inventory(
        NULLIF(v_item ->> 'category_id', '')::uuid,
        NULLIF(v_item ->> 'subcategory_id', '')::uuid,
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
        'source_row', v_source_row, 'status', 'created',
        'product_id', v_product_id, 'message', 'Product and inventory created.'
      ));
    EXCEPTION WHEN OTHERS THEN
      v_results := v_results || jsonb_build_array(jsonb_build_object(
        'source_row', COALESCE(v_source_row, 0), 'status', 'failed',
        'product_id', NULL, 'message', LEFT(SQLERRM, 400)
      ));
    END;
  END LOOP;
  RETURN v_results;
END;
$function$;

COMMENT ON FUNCTION public.admin_import_products_batch(jsonb)
IS 'Admin-only catalogue import. Creates product and inventory per row with row-level rollback and result reporting.';
REVOKE ALL ON FUNCTION public.admin_import_products_batch(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_import_products_batch(jsonb) TO authenticated;
COMMIT;

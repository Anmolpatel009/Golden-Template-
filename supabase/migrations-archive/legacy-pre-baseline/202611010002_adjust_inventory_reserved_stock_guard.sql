-- Inventory Management V1: prevent stock adjustments from consuming reserved units.
-- Existing signature and audit table contract are preserved.

BEGIN;

CREATE OR REPLACE FUNCTION public.adjust_inventory(
  p_product_id uuid,
  p_quantity_change integer,
  p_reason text
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  current_quantity integer;
  current_reserved_quantity integer;
  new_quantity integer;
  admin_user_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized'
      USING ERRCODE = '42501';
  END IF;

  IF p_product_id IS NULL THEN
    RAISE EXCEPTION 'Product ID is required'
      USING ERRCODE = '22023';
  END IF;

  IF p_quantity_change IS NULL OR p_quantity_change = 0 THEN
    RAISE EXCEPTION 'Quantity change cannot be zero'
      USING ERRCODE = '22023';
  END IF;

  IF p_reason IS NULL OR BTRIM(p_reason) = '' THEN
    RAISE EXCEPTION 'Adjustment reason is required'
      USING ERRCODE = '22023';
  END IF;

  admin_user_id := auth.uid();

  SELECT i.quantity, i.reserved_quantity
  INTO current_quantity, current_reserved_quantity
  FROM public.inventory AS i
  WHERE i.product_id = p_product_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Inventory record not found'
      USING ERRCODE = 'P0002';
  END IF;

  new_quantity := current_quantity + p_quantity_change;

  IF new_quantity < 0 THEN
    RAISE EXCEPTION
      'Insufficient stock. Current quantity: %, requested change: %',
      current_quantity,
      p_quantity_change
      USING ERRCODE = '23514';
  END IF;

  IF new_quantity < current_reserved_quantity THEN
    RAISE EXCEPTION
      'Adjustment would reduce on-hand stock below reserved quantity. Current reserved quantity: %, requested new quantity: %',
      current_reserved_quantity,
      new_quantity
      USING ERRCODE = '23514';
  END IF;

  UPDATE public.inventory
  SET
    quantity = new_quantity,
    updated_at = now()
  WHERE product_id = p_product_id;

  INSERT INTO public.inventory_adjustments (
    product_id,
    quantity_change,
    quantity_before,
    quantity_after,
    reason,
    created_by
  )
  VALUES (
    p_product_id,
    p_quantity_change,
    current_quantity,
    new_quantity,
    BTRIM(p_reason),
    admin_user_id
  );

  RETURN new_quantity;
END;
$function$;

COMMENT ON FUNCTION public.adjust_inventory(uuid, integer, text)
IS 'Admin-only atomic stock adjustment with row locking, adjustment history, and protection for reserved quantities.';

REVOKE ALL ON FUNCTION public.adjust_inventory(uuid, integer, text)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.adjust_inventory(uuid, integer, text)
TO authenticated;

COMMIT;

# Catalogue Reset + Auto-Taxonomy Import V1 — Implementation Notes

## User flow

1. Open Admin → Catalogue Upload.
2. Review current product/category/subcategory/image/inventory counts.
3. Type `CLEAR CATALOG` and confirm.
4. The storefront becomes empty.
5. Upload the new spreadsheet and import. The importer creates missing categories and subcategories automatically and attaches each subcategory to the category value in the same row.

## Data behavior

- Deletes: `products`, `categories`, `subcategories`.
- FK cascades: `product_images`, `inventory`, `inventory_adjustments`.
- Preserves `orders` and `order_items` snapshot rows. `order_items.product_id` becomes nullable and its FK uses `ON DELETE SET NULL`.
- Does not modify customer, payment, auth, storefront configuration, theme, or storefront-media data.
- Removes public Storage objects from the `product-images` bucket when their URLs match the bucket path. Storage errors are reported after the database reset.

## SQL operations

`admin_catalog_reset_preview()` and `admin_reset_catalog(...)` are SECURITY DEFINER functions with `auth.uid()` + `public.is_admin()` checks, restricted execute grants, expected-count checks, and explicit table locks. The reset function performs all relational deletes in one PostgreSQL transaction.

`admin_import_products_batch(jsonb)` is replaced to resolve/create taxonomy within each row-level exception block. Thus, if a product row fails, any category/subcategory that row created is rolled back with it. Matching inactive taxonomy records are reactivated and reused.

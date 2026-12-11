# Catalog Upload V1

## Scope

- Protected `/admin/catalog-upload` route, linked from the Products page.
- `.xlsx` and `.csv` parsing and template downloads.
- Known header aliases are mapped automatically. Every mapping can be changed manually.
- Editable preview rows and validation for product name, price, compare-at price, stock, MOQ, low-stock threshold, status, active category/subcategory references, existing SKU collisions and duplicate SKUs inside the upload.
- Preview-first confirmation. Parsing and mapping do not write to the database.
- Downloadable normalized Excel workbook from the review stage.
- Row-level success/failure report and failed-row CSV export.
- Database batch function invokes the existing `admin_create_product_with_inventory(...)` function for each row. A per-row exception boundary rolls back only that row's writes.

## Limits and behavior

- Supported formats: `.xlsx` and `.csv`; legacy `.xls`, `.xlsm`, PDF and image files are not supported.
- Maximum size: 10 MB. Maximum rows per import: 250.
- XLSX reads the first visible worksheet. The header row is detected within the first 15 non-empty rows.
- Header detection is deterministic alias matching, not an AI model. Unrecognized columns can be mapped manually.
- Required: product name and price. Defaults: stock `0`, MOQ `1`, low-stock threshold `10`, status `Active`.
- Category and subcategory must match existing active records. Categories are not created by this importer.
- Product images and bulk image ZIP mapping are deferred.
- Existing products are never updated. Supplied duplicate SKUs are rejected, including collisions in the database.
- Each row is independently committed or reported failed. A failure does not roll back other successful rows in the batch.

## Database prerequisites

The Product Management V1 prerequisite migration `202611010001_product_management_prerequisites.sql` must already have been applied. The batch importer calls `public.admin_create_product_with_inventory(...)` to preserve atomic product plus initial inventory creation.

Apply `202611010003_admin_catalog_import_batch.sql` to the intended development/staging Supabase project before importing through the UI. The standalone installer only copies files; it does not execute the migration.

## Install and verify

1. Confirm `.env.local` references the intended development/staging Supabase project.
2. Apply the SQL migration in Supabase SQL Editor.
3. Run `Apply-CatalogUploadV1-Standalone.ps1` against the new `admin-panel` project.
4. Run `npm.cmd install` to add ExcelJS and update the lockfile.
5. Run `npm.cmd run build`.
6. Start the app and test `/admin/catalog-upload` with a small test file before importing a real supplier catalogue.

## Security

- Parse and template endpoints require the existing admin session.
- The import Server Action checks admin access again.
- The database RPC checks `auth.uid()` and `public.is_admin()` and grants execute only to `authenticated` users.
- No service-role key is used in the app code.
- No direct browser insert is used. The browser submits reviewed values to a protected Server Action, then to the database RPC.
- No environment values, login/auth flows, product ordering or the old read-only reference project are modified.

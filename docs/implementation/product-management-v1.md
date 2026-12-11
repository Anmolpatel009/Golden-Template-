# Product Management V1 — Implementation Slice 1

## Included
- Protected `/admin/products` catalogue route using the existing `getAdminUser()` guard.
- `/login` page using the existing Supabase browser client and password authentication.
- Server-side catalogue query with search, category/subcategory/status filters and pagination.
- Catalogue columns for product image, category, SKU, price, available stock, MOQ and status.
- `/admin/products/new` form and server action calling `admin_create_product_with_inventory`.
- Initial stock, reserved quantity initialization, MOQ and low-stock threshold are persisted by the database function in one transaction.

## Explicitly deferred to Slice 2
- Product edit/update flow.
- Product image upload / replace / remove / image ordering.
- Product deletion policy UI.
- Global and category-specific drag-and-drop ordering interfaces.
- Category/subcategory CRUD.
- Golden Template spreadsheet import.

## Important assumptions
- Uses the audited `public` schema and existing Supabase helpers in `lib/supabase`.
- Requires the three database migration parts already applied.
- Uses the `product-images` bucket later; this slice only displays existing public image URLs.
- No service-role key is used by the app.

## Verification
Run from the new admin project root:

```powershell
npm.cmd run build
```

Then start the dev server and verify:
- `/login` loads.
- An authorized admin can sign in and reach `/admin/products`.
- A non-admin or signed-out user cannot reach `/admin/products` or `/admin/products/new`.
- Product search / filters / pagination work.
- Creating a product persists product + inventory + MOQ + low-stock threshold together.

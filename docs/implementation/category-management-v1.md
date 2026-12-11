# Category & Subcategory Management V1

## Scope

This implementation adds protected category and subcategory management to the new `admin-panel` project.

- Category list with name/slug search and active/inactive filters.
- Create and edit categories: name, unique slug, description, optional image URL and active state.
- Create and edit subcategories within a parent category: name, unique-within-category slug, description, display position and active state.
- Category detail page with its subcategory list.
- Links between category management and the product catalogue.
- Server-side authentication checks and Supabase RLS enforcement.

## Data contract

Categories use the existing `public.categories` columns: `id`, `name`, `slug`, `description`, `image_url`, `is_active`, `created_at`, `updated_at`.

Subcategories use the existing `public.subcategories` columns: `id`, `category_id`, `name`, `slug`, `description`, `display_order`, `is_active`, `created_at`, `updated_at`.

Existing unique constraints enforce global category slug uniqueness and `(category_id, slug)` subcategory slug uniqueness.

## Safety decisions

- No physical delete controls are included. Categories and subcategories can be deactivated/reactivated to preserve product references and avoid accidental catalogue orphaning.
- Changing category active state does not change product active state or automatically deactivate subcategories.
- Subcategory parent reassignment is intentionally not included in V1.
- Category image URL can be entered, but image file upload is deferred to the media/image-management slice. The existing image bucket remains untouched.
- `subcategories.display_order` is a subcategory display position. It does not alter global product order or category-specific product order.
- No database migration or package installation is required for this feature.

## Routes

- `/admin/categories`
- `/admin/categories/new`
- `/admin/categories/[id]`
- `/admin/categories/[id]/subcategories/new`
- `/admin/categories/[id]/subcategories/[subcategoryId]`

## Verification checklist

1. Admin-only route access; unauthenticated users redirect to login.
2. Category list renders active and inactive records.
3. Category name auto-generates a slug on create; manually edited slugs remain untouched.
4. Duplicate category slug returns a validation message.
5. Subcategory creation is scoped to an existing parent category.
6. Duplicate subcategory slug is rejected within the same category.
7. Subcategory updates are constrained to the requested parent category.
8. Deactivated records remain visible in admin and can be reactivated.
9. Product catalogue links continue to resolve category IDs and subcategory IDs.
10. `npm.cmd run build` passes.

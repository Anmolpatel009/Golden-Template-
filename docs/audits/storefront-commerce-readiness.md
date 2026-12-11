# Storefront + Admin + Catalogue + Checkout Readiness Audit
Generated: 2026-11-30 10:10:51
Project: C:\Users\ACER\Desktop\Global Admin\admin-panel
Reference reuse: C:\Users\ACER\Desktop\Global Admin\reference-reuse

SAFETY: Read-only source audit. This script does not edit files, run SQL, connect to Supabase, install packages, run a build, or print environment variable values.

========================================================================================
1. PROJECT AND TOOLCHAIN
========================================================================================
Package: admin-panel@0.1.0
Next: 16.3.1
React: 19.2.8
Supabase SSR: ^0.12.7
Supabase JS: ^2.118.0
Scripts: {"dev":"next dev","build":"next build","start":"next start","lint":"eslint"}
package-lock.json: True
Git repository: True

========================================================================================
2. INSTALLED STOREFRONT ROUTES
========================================================================================
app\(storefront)\cart\page.tsx
app\(storefront)\checkout\page.tsx
app\(storefront)\layout.tsx
app\(storefront)\page.tsx
app\(storefront)\products\[slug]\page.tsx
app\(storefront)\shop\[category]\page.tsx
app\(storefront)\shop\page.tsx
app\admin\catalog-upload\_components\catalog-upload-studio.tsx
app\admin\catalog-upload\actions.ts
app\admin\catalog-upload\layout.tsx
app\admin\catalog-upload\page.tsx
app\admin\categories\[id]\page.tsx
app\admin\categories\[id]\subcategories\[subcategoryId]\page.tsx
app\admin\categories\[id]\subcategories\new\page.tsx
app\admin\categories\_components\category-form.tsx
app\admin\categories\_components\subcategory-form.tsx
app\admin\categories\actions.ts
app\admin\categories\layout.tsx
app\admin\categories\new\page.tsx
app\admin\categories\page.tsx
app\admin\inventory\[productId]\page.tsx
app\admin\inventory\actions.ts
app\admin\inventory\layout.tsx
app\admin\inventory\page.tsx
app\admin\layout.tsx
app\admin\page.tsx
app\admin\products\_components\product-create-form.tsx
app\admin\products\actions.ts
app\admin\products\new\page.tsx
app\admin\products\page.tsx
app\api\admin\catalog-upload\export\route.ts
app\api\admin\catalog-upload\parse\route.ts
app\api\admin\catalog-upload\template\route.ts

========================================================================================
3. ADMIN NAVIGATION AND CURRENT MODULES
========================================================================================
Admin page routes:
app\admin\catalog-upload\page.tsx
app\admin\categories\[id]\page.tsx
app\admin\categories\[id]\subcategories\[subcategoryId]\page.tsx
app\admin\categories\[id]\subcategories\new\page.tsx
app\admin\categories\new\page.tsx
app\admin\categories\page.tsx
app\admin\inventory\[productId]\page.tsx
app\admin\inventory\page.tsx
app\admin\page.tsx
app\admin\products\new\page.tsx
app\admin\products\page.tsx

Potential navigation/sidebar files:
[No filename match]

========================================================================================
4. ADMIN / STOREFRONT / PAYMENT SOURCE FILES
========================================================================================
PRESENT: app\admin\layout.tsx
PRESENT: app\admin\page.tsx
PRESENT: lib\admin\auth.ts
PRESENT: lib\supabase\server.ts
PRESENT: lib\supabase\client.ts
PRESENT: lib\admin\products\queries.ts
PRESENT: app\admin\products\actions.ts
PRESENT: lib\admin\categories\queries.ts
PRESENT: lib\admin\inventory\queries.ts
PRESENT: lib\storefront\catalog.ts
PRESENT: components\storefront\master-theme\cart-provider.tsx
PRESENT: components\storefront\master-theme\product-purchase-panel.tsx
PRESENT: components\storefront\master-theme\checkout-form.tsx
PRESENT: app\(storefront)\page.tsx
PRESENT: app\(storefront)\checkout\page.tsx
MISSING: app\api\orders\create\route.ts
MISSING: app\api\orders\checkout\route.ts
MISSING: app\api\payments\razorpay\create\route.ts
MISSING: app\api\payments\razorpay\verify\route.ts
MISSING: app\api\payments\razorpay\webhook\route.ts
MISSING: lib\payments\razorpay.ts

========================================================================================
5. STOREFRONT CONFIGURATION / THEME / CMS SOURCE FILES
========================================================================================
app\(storefront)\cart\page.tsx
app\(storefront)\checkout\page.tsx
app\(storefront)\layout.tsx
app\(storefront)\page.tsx
app\(storefront)\products\[slug]\page.tsx
app\(storefront)\shop\[category]\page.tsx
app\(storefront)\shop\page.tsx
components\storefront\master-theme\cart-page-client.tsx
components\storefront\master-theme\cart-provider.tsx
components\storefront\master-theme\checkout-form.tsx
components\storefront\master-theme\product-card.tsx
components\storefront\master-theme\product-grid.tsx
components\storefront\master-theme\product-purchase-panel.tsx
components\storefront\master-theme\quick-add-button.tsx
components\storefront\master-theme\storefront-footer.tsx
components\storefront\master-theme\storefront-header.tsx
lib\storefront\catalog.ts

========================================================================================
6. DATABASE MIGRATION INVENTORY
========================================================================================
supabase\migrations\202611010002_adjust_inventory_reserved_stock_guard.sql
supabase\migrations\202611010003_admin_catalog_import_batch.sql

========================================================================================
7. DATABASE CONTRACTS RELEVANT TO COMMERCE
========================================================================================
supabase\migrations\202611010002_adjust_inventory_reserved_stock_guard.sql:6: CREATE OR REPLACE FUNCTION public.adjust_inventory(
supabase\migrations\202611010002_adjust_inventory_reserved_stock_guard.sql:103: REVOKE ALL ON FUNCTION public.adjust_inventory(uuid, integer, text)
supabase\migrations\202611010002_adjust_inventory_reserved_stock_guard.sql:106: GRANT EXECUTE ON FUNCTION public.adjust_inventory(uuid, integer, text)
supabase\migrations\202611010003_admin_catalog_import_batch.sql:5: CREATE OR REPLACE FUNCTION public.admin_import_products_batch(p_rows jsonb)
supabase\migrations\202611010003_admin_catalog_import_batch.sql:82: REVOKE ALL ON FUNCTION public.admin_import_products_batch(jsonb) FROM PUBLIC, anon;
supabase\migrations\202611010003_admin_catalog_import_batch.sql:83: GRANT EXECUTE ON FUNCTION public.admin_import_products_batch(jsonb) TO authenticated;

========================================================================================
8. SERVER API ROUTES
========================================================================================
app\api\admin\catalog-upload\export\route.ts
app\api\admin\catalog-upload\parse\route.ts
app\api\admin\catalog-upload\template\route.ts

========================================================================================
9. PAYMENT AND ORDER SYMBOL REFERENCES (SOURCE ONLY)
========================================================================================
app\admin\inventory\actions.ts:102: reserved_quantity: 0,
app\admin\inventory\page.tsx:64: <p className="mt-2 text-sm text-gray-600">Monitor on-hand, reserved and available quantities. Record every stock adjustment with a reason.</p>
app\admin\inventory\page.tsx:90: <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3 font-semibold">Product</th><th className="px-5 py-3 font-semibold">Category</th><th className="px-5 py-3 font-semibold">On hand</th><th className="px-5 py-â€¦
app\admin\inventory\page.tsx:95: const reserved = inventory?.reserved_quantity ?? null;
app\admin\inventory\[productId]\page.tsx:32: const reserved = inventory?.reserved_quantity ?? 0;
app\admin\products\page.tsx:159: const reserved = Number(inventory?.reserved_quantity ?? 0);
backups\catalog-upload-v1-20261101-030103\products-page.tsx:159: const reserved = Number(inventory?.reserved_quantity ?? 0);
backups\category-management-v1-20261101-021204\app\admin\products\page.tsx:159: const reserved = Number(inventory?.reserved_quantity ?? 0);
backups\inventory-management-v1-20261101-022320\app\admin\products\page.tsx:159: const reserved = Number(inventory?.reserved_quantity ?? 0);
lib\admin\inventory\queries.ts:19: reserved_quantity: number;
lib\admin\inventory\queries.ts:42: if (inventory.reserved_quantity > inventory.quantity) return "over-reserved";
lib\admin\inventory\queries.ts:43: const available = inventory.quantity - inventory.reserved_quantity;
lib\admin\inventory\queries.ts:52: ? Math.max(0, inventory.quantity - inventory.reserved_quantity)
lib\admin\inventory\queries.ts:91: reserved_quantity,
lib\admin\inventory\queries.ts:176: reserved_quantity,
lib\admin\products\queries.ts:41: reserved_quantity,
lib\storefront\catalog.ts:46: reserved_quantity: number;
lib\storefront\catalog.ts:101: ? Math.max(0, inventory.quantity - inventory.reserved_quantity)
lib\storefront\catalog.ts:119: inventory ( quantity, reserved_quantity ),
supabase\migrations\202611010002_adjust_inventory_reserved_stock_guard.sql:18: current_reserved_quantity integer;
supabase\migrations\202611010002_adjust_inventory_reserved_stock_guard.sql:44: SELECT i.quantity, i.reserved_quantity
supabase\migrations\202611010002_adjust_inventory_reserved_stock_guard.sql:45: INTO current_quantity, current_reserved_quantity
supabase\migrations\202611010002_adjust_inventory_reserved_stock_guard.sql:65: IF new_quantity < current_reserved_quantity THEN
supabase\migrations\202611010002_adjust_inventory_reserved_stock_guard.sql:68: current_reserved_quantity,

========================================================================================
10. EXISTING ENVIRONMENT VARIABLE NAMES (VALUES NEVER READ)
========================================================================================
File: .env.local
  NEXT_PUBLIC_SUPABASE_URL=<VALUE REDACTED>
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<VALUE REDACTED>

========================================================================================
11. REFERENCE-REUSE STOREFRONT / CONFIGURATION IMPLEMENTATION INVENTORY
========================================================================================
app\admin\bulk-orders\[id]\page.tsx
app\admin\bulk-orders\page.tsx
app\admin\homepage\page.tsx
app\admin\media\page.tsx
app\admin\orders\[id]\page.tsx
app\admin\orders\page.tsx
app\admin\products\navbar-modification\page.tsx
app\admin\storefront\[id]\page.tsx
app\admin\storefront\new\page.tsx
app\admin\storefront\page.tsx
components\bulk-orders\BulkOrderStatusForm.tsx
components\collection-banners\CategoryBannerEditor.tsx
components\collection-banners\CollectionBannerEditor.tsx
components\homepage\HomepageSectionEditor.tsx
components\homepage-banners\HomepageBannerEditor.tsx
components\homepage-banners\HomepagePromotionalBanners.tsx
components\media\MediaActions.tsx
components\media\MediaCard.tsx
components\media\MediaUploader.tsx
components\navbar-modification\NavbarModificationManager.tsx
components\navbar-modification\SiteAppearanceManager.tsx
components\orders\OrderStatusForm.tsx
components\storefront\StorefrontNavCardActions.tsx
components\storefront\StorefrontNavCardEditForm.tsx
components\storefront\StorefrontNavCardForm.tsx
components\storefront\StorefrontNavCardReorder.tsx
lib\admin\bulk-orders\actions.ts
lib\admin\bulk-orders\queries.ts
lib\admin\collection-banners\queries.ts
lib\admin\homepage\queries.ts
lib\admin\media\queries.ts
lib\admin\navbar-modification\queries.ts
lib\admin\orders\actions.ts
lib\admin\orders\queries.ts
lib\admin\storefront\queries.ts
supabase\migrations\202609100002_create_homepage_banners.sql
supabase\migrations\202609100003_add_homepage_banner_destination_url.sql

========================================================================================
12. GIT STATUS
========================================================================================
 M README.md
 D app/page.tsx
 M package-lock.json
 M package.json
 D scripts/inspect-product-catalogue.ps1
 D scripts/inspect-storefront-ordering.ps1
 M tsconfig.json
?? .golden-template-backups/
?? APPLY-CHECKLIST.txt
?? app/(storefront)/
?? app/admin/
?? app/api/
?? app/login/
?? backups/
?? components/
?? docs/audits/product-management-readiness.md
?? docs/implementation/
?? lib/
?? proxy.ts
?? scripts/Apply-ProductManagementV1.ps1
?? scripts/audit-product-management-final.ps1
?? scripts/audit-product-management-fixed.ps1
?? supabase/

========================================================================================
13. NEXT DECISIONS REQUIRED
========================================================================================
Use the verified source contracts above before preparing migrations or modifying payment/order logic.
Do not run this report against production secrets or upload .env files.
No application files or database objects were changed by this audit.

# Product Catalogue — Reference Audit

Generated: 2026-10-31 21:08:13

## Audit scope

- Reference: reference/reuse/admin-panel
- Working project: admin-panel
- Mode: read-only source inspection
- Focus: products, categories, storefront ordering, media, database and authorization
- Environment variable values are not read or reported.

## Reference project technology

- Project: prakriti-maitri-admin
- Version: 0.1.0

### dependencies
- @supabase/ssr: ^0.12.4
- @supabase/supabase-js: ^2.111.0
- next: 16.3.1
- react: 19.2.8
- react-dom: 19.2.8

### devDependencies
- @tailwindcss/postcss: ^4
- @types/react: ^19
- @types/react-dom: ^19
- eslint-config-next: 16.3.1
- tailwindcss: ^4
- typescript: ^5

## Reference source inventory

Total scanned source files: 108

- .css: 1
- .json: 2
- .md: 3
- .mjs: 2
- .sql: 2
- .ts: 26
- .tsx: 72

## Candidate product and related implementation files

- app\admin\bulk-orders\[id]\page.tsx
- app\admin\bulk-orders\page.tsx
- app\admin\categories\[id]\page.tsx
- app\admin\categories\[id]\subcategories\[subcategoryId]\page.tsx
- app\admin\categories\[id]\subcategories\new\page.tsx
- app\admin\categories\new\page.tsx
- app\admin\categories\page.tsx
- app\admin\inventory\[productId]\page.tsx
- app\admin\inventory\[productId]\threshold\route.ts
- app\admin\inventory\page.tsx
- app\admin\media\page.tsx
- app\admin\orders\[id]\page.tsx
- app\admin\orders\page.tsx
- app\admin\products\@modal\(.)[id]\page.tsx
- app\admin\products\@modal\(.)new\page.tsx
- app\admin\products\@modal\default.tsx
- app\admin\products\[id]\page.tsx
- app\admin\products\announcements\page.tsx
- app\admin\products\layout.tsx
- app\admin\products\navbar-modification\page.tsx
- app\admin\products\new\page.tsx
- app\admin\products\ordering\page.tsx
- app\admin\products\page.tsx
- app\admin\products\product-card-modification\page.tsx
- app\api\admin\inventory\[productId]\threshold\route.ts
- app\api\admin\products\suggestions\route.ts
- components\bulk-orders\BulkOrderStatusForm.tsx
- components\categories\CategoryEditForm.tsx
- components\categories\CategoryForm.tsx
- components\categories\subcategories\SubcategoryEditForm.tsx
- components\categories\subcategories\SubcategoryForm.tsx
- components\collection-banners\CategoryBannerEditor.tsx
- components\inventory\InventoryAdjustmentForm.tsx
- components\inventory\InventoryThresholdForm.tsx
- components\media\MediaActions.tsx
- components\media\MediaCard.tsx
- components\media\MediaUploader.tsx
- components\orders\OrderStatusForm.tsx
- components\product-card-modification\ProductCardModificationManager.tsx
- components\product-ordering\ProductOrderingManager.tsx
- components\products\ProductCatalogFilters.tsx
- components\products\ProductEditForm.tsx
- components\products\ProductForm.tsx
- components\products\ProductImageManager.tsx
- components\products\ProductImageUploader.tsx
- components\products\ProductRemovalAction.tsx
- components\products\ProductSearchInput.tsx
- components\storefront\StorefrontNavCardReorder.tsx
- lib\admin\bulk-orders\actions.ts
- lib\admin\bulk-orders\queries.ts
- lib\admin\categories\queries.ts
- lib\admin\inventory\queries.ts
- lib\admin\media\queries.ts
- lib\admin\orders\actions.ts
- lib\admin\orders\queries.ts
- lib\admin\product-card-modification\queries.ts
- lib\admin\product-ordering\queries.ts
- lib\admin\products\queries.ts
- lib\supabase\client.ts
- lib\supabase\server.ts
- lib\utils\prepare-image-for-upload.ts
- supabase\migrations\202609100002_create_homepage_banners.sql
- supabase\migrations\202609100003_add_homepage_banner_destination_url.sql

## Existing route entry points

- app\admin\bulk-orders\[id]\page.tsx
- app\admin\bulk-orders\page.tsx
- app\admin\categories\[id]\page.tsx
- app\admin\categories\[id]\subcategories\[subcategoryId]\page.tsx
- app\admin\categories\[id]\subcategories\new\page.tsx
- app\admin\categories\new\page.tsx
- app\admin\categories\page.tsx
- app\admin\custom-bags\[id]\page.tsx
- app\admin\custom-bags\page.tsx
- app\admin\customers\[id]\page.tsx
- app\admin\customers\page.tsx
- app\admin\extra-charges\page.tsx
- app\admin\homepage\page.tsx
- app\admin\inventory\[productId]\page.tsx
- app\admin\inventory\[productId]\threshold\route.ts
- app\admin\inventory\page.tsx
- app\admin\layout.tsx
- app\admin\media\page.tsx
- app\admin\orders\[id]\page.tsx
- app\admin\orders\page.tsx
- app\admin\page.tsx
- app\admin\products\@modal\(.)[id]\page.tsx
- app\admin\products\@modal\(.)new\page.tsx
- app\admin\products\[id]\page.tsx
- app\admin\products\announcements\page.tsx
- app\admin\products\layout.tsx
- app\admin\products\navbar-modification\page.tsx
- app\admin\products\new\page.tsx
- app\admin\products\ordering\page.tsx
- app\admin\products\page.tsx
- app\admin\products\product-card-modification\page.tsx
- app\admin\storefront\[id]\page.tsx
- app\admin\storefront\new\page.tsx
- app\admin\storefront\page.tsx
- app\admin\wedding-return-gifts\page.tsx
- app\api\admin\inventory\[productId]\threshold\route.ts
- app\api\admin\products\suggestions\route.ts
- app\layout.tsx
- app\login\page.tsx
- app\page.tsx

## Database and migration files

- lib\supabase\client.ts
- lib\supabase\server.ts
- supabase\migrations\202609100002_create_homepage_banners.sql
- supabase\migrations\202609100003_add_homepage_banner_destination_url.sql

## Product CRUD, fields and variants

### app\admin\layout.tsx
```text
   32: 
   33:             <Link
   34:               href="/admin/products"
   35:               className="block rounded-md px-3 py-2 text-sm hover:bg-gray-100"
   36:             >
```
```text
   39: 
   40:             <Link
   41:               href="/admin/products/ordering"
   42:               className="ml-3 block rounded-md px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
   43:             >
```
```text
   46: 
   47:             <Link
   48:               href="/admin/products/product-card-modification"
   49:               className="ml-3 block rounded-md px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
   50:             >
```
```text
   53: 
   54:             <Link
   55:               href="/admin/products/navbar-modification"
   56:               className="ml-3 block rounded-md px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
   57:             >
```

### app\admin\page.tsx
```text
   59: 
   60:         <div className="rounded-lg border bg-white p-5">
   61:           <p className="text-sm text-gray-500">Products</p>
   62:           <p className="mt-2 text-2xl font-semibold">
   63:             {stats.products}
```
```text
  131:           {lowStock.length === 0 ? (
  132:             <p className="mt-4 text-sm text-gray-500">
  133:               No low-stock products.
  134:             </p>
  135:           ) : (
```
```text
  137:               {lowStock.slice(0, 5).map((item) => (
  138:                 <div
  139:                   key={item.product_id}
  140:                   className="flex items-center justify-between border-b pb-4 last:border-b-0 last:pb-0"
  141:                 >
```
```text
  142:                   <div>
  143:                     <p className="text-sm font-medium">
  144:                       {item.product?.name ?? "Unknown Product"}
  145:                     </p>
  146: 
```

### app\admin\bulk-orders\page.tsx
```text
  157:                       <div>
  158:                         <p>
  159:                           {enquiry.product?.name ??
  160:                             enquiry.category?.name ??
  161:                             "General"}
```
```text
  162:                         </p>
  163: 
  164:                         {enquiry.product &&
  165:                           enquiry.category && (
  166:                             <p className="text-xs text-gray-500">
```

### app\admin\bulk-orders\[id]\page.tsx
```text
   82:             <div>
   83:               <p className="text-gray-500">
   84:                 Interested Product
   85:               </p>
   86: 
```

### app\admin\categories\page.tsx
```text
   20: 
   21:           <p className="mt-1 text-sm text-gray-500">
   22:             Manage product categories and subcategories.
   23:           </p>
   24:         </div>
```

### app\admin\categories\new\page.tsx
```text
   18: 
   19:         <p className="mt-1 text-sm text-gray-500">
   20:           Create a new product category.
   21:         </p>
   22:       </div>
```

### app\admin\inventory\page.tsx
```text
   40:         <div className="rounded-lg border bg-white p-5">
   41:           <p className="text-sm text-gray-500">
   42:             Total Products
   43:           </p>
   44: 
```
```text
   87:                 <tr>
   88:                   <th className="px-5 py-3 font-medium">
   89:                     Product
   90:                   </th>
   91: 
```
```text
  126:                       <div>
  127:                         <p className="font-medium">
  128:                           {item.product?.name ??
  129:                             "Unknown Product"}
  130:                         </p>
```
```text
  132:                         {!item.product?.is_active && (
  133:                           <span className="text-xs text-gray-500">
  134:                             Inactive product
  135:                           </span>
  136:                         )}
```

### app\admin\inventory\[productId]\page.tsx
```text
   25:   }
   26: 
   27:   const product = Array.isArray(inventory.products)
   28:     ? inventory.products[0]
   29:     : inventory.products;
```
```text
   51:       </div>
   52: 
   53:       {/* Product + Stock Summary */}
   54:       <div className="rounded-lg border bg-white p-6">
   55:         <div className="mb-6">
```
```text
   59: 
   60:           <p className="mt-1 text-sm text-gray-500">
   61:             SKU: {product?.sku || "â€”"}
   62:           </p>
   63:         </div>
```
```text
  120:       {/* Low Stock Threshold */}
  121:       <InventoryThresholdForm
  122:         productId={inventory.product_id}
  123:         currentThreshold={inventory.low_stock_threshold}
  124:       />
```

### app\admin\inventory\[productId]\threshold\route.ts
```text
   16:       return NextResponse.json(
   17:         {
   18:           error: "Product ID is required.",
   19:         },
   20:         { status: 400 }
```
```text
   57:         updated_at: new Date().toISOString(),
   58:       })
   59:       .eq("product_id", productId)
   60:       .select(
   61:         `
```

### app\admin\orders\[id]\page.tsx
```text
  163: 
  164:           <p className="mt-1 text-sm text-gray-500">
  165:             Products included in this order.
  166:           </p>
  167:         </div>
```
```text
  172:               <tr>
  173:                 <th className="px-5 py-3 font-medium">
  174:                   Product
  175:                 </th>
  176: 
```

### app\admin\products\page.tsx
```text
    3:   getAdminProductCatalogCountRows,
    4:   getAdminProducts,
    5: } from "@/lib/admin/products/queries";
    6: import ProductSearchInput from "@/components/products/ProductSearchInput";
    7: import ProductCatalogFilters from "@/components/products/ProductCatalogFilters";
```
```text
   43:       : 10;
   44: 
   45:   const [products, categories, subcategories, catalogProductRows] = await Promise.all([
   46:     getAdminProducts({
   47:       search,
```
```text
   54:   ]);
   55: 
   56:   const visibleProducts = products.slice(0, visibleLimit);
   57:   const hasMoreProducts = visibleProducts.length < products.length;
   58:   const nextVisibleLimit = Math.min(visibleLimit + 10, products.length);
```
```text
   66:   const subcategoryProductCounts = new Map<string, number>();
   67: 
   68:   for (const product of catalogProductRows) {
   69:     if (product.category_id) {
   70:       categoryProductCounts.set(
```

### app\admin\products\@modal\(.)new\page.tsx
```text
    1: import Link from "next/link";
    2: import ProductForm from "@/components/products/ProductForm";
    3: import { getAdminProduct } from "@/lib/admin/products/queries";
    4: import {
```
```text
   24:         role="dialog"
   25:         aria-modal="true"
   26:         aria-labelledby="add-product-modal-title"
   27:         className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-gray-50 shadow-2xl"
   28:       >
```
```text
   29:         <div className="flex items-center justify-between border-b bg-white px-6 py-4">
   30:           <div>
   31:             <h2 id="add-product-modal-title" className="text-xl font-semibold">
   32:               Add Product
   33:             </h2>
```
```text
   38: 
   39:           <Link
   40:             href="/admin/products"
   41:             className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
   42:           >
```

### app\admin\products\@modal\(.)[id]\page.tsx
```text
    1: import { notFound } from "next/navigation";
    2: import ProductEditForm from "@/components/products/ProductEditForm";
    3: import {
    4:   getAdminCategories,
```
```text
    5:   getAdminSubcategories,
    6: } from "@/lib/admin/categories/queries";
    7: import { getAdminProduct } from "@/lib/admin/products/queries";
    8: 
    9: export default async function EditProductModalPage({
```
```text
   14:   const { id } = await params;
   15: 
   16:   const [product, categories, subcategories] = await Promise.all([
   17:     getAdminProduct(id),
   18:     getAdminCategories(),
```
```text
   20:   ]);
   21: 
   22:   if (!product) {
   23:     notFound();
   24:   }
```

### app\admin\products\new\page.tsx
```text
    1: import { getAdminProduct, getAdminCategories, getAdminSubcategories } from "@/lib/admin/products/queries";
    2: import ProductForm from "@/components/products/ProductForm";
    3: 
```
```text
   21:     <div>
   22:       <div className="mb-8">
   23:         <h2 className="text-2xl font-semibold">Add Product</h2>
   24:         <p className="mt-1 text-sm text-gray-500">
   25:           Add a new product to the Prakriti Maitri store.
```

### app\admin\products\ordering\page.tsx
```text
    1: import ProductOrderingManager from "@/components/product-ordering/ProductOrderingManager";
    2: import { getProductOrderingData } from "@/lib/admin/product-ordering/queries";
    3: 
```
```text
    9:     <main className="mx-auto max-w-7xl px-8 py-8">
   10:       <ProductOrderingManager
   11:         products={products}
   12:         categories={categories}
   13:         subcategories={subcategories}
```

### app\admin\products\product-card-modification\page.tsx
```text
    1: import ProductCardModificationManager from "@/components/product-card-modification/ProductCardModificationManager";
    2: import { getProductCardStyling } from "@/lib/admin/product-card-modification/queries";
    3: 
```

### app\admin\products\[id]\page.tsx
```text
    4:   getAdminProduct,
    5:   getAdminSubcategories,
    6: } from "@/lib/admin/products/queries";
    7: import ProductEditForm from "@/components/products/ProductEditForm";
    8: 
```
```text
   14:   const { id } = await params;
   15: 
   16:   const [product, categories, subcategories] = await Promise.all([
   17:     getAdminProduct(id),
   18:     getAdminCategories(),
```
```text
   20:   ]);
   21: 
   22:   if (!product) {
   23:     notFound();
   24:   }
```
```text
   25: 
   26:   const inventory = Array.isArray(product.inventory)
   27:     ? product.inventory[0]
   28:     : product.inventory;
   29: 
```

### app\admin\storefront\new\page.tsx
```text
    2: import StorefrontNavCardForm from "@/components/storefront/StorefrontNavCardForm";
    3: import { getAdminCategories, getAdminSubcategories } from "@/lib/admin/categories/queries";
    4: import { getAdminProducts } from "@/lib/admin/products/queries";
    5: 
    6: export default async function NewStorefrontCardPage() {
```
```text
   33:         categories={categories}
   34:         subcategories={subcategories}
   35:         products={products}
   36:       />
   37:     </main>
```

### app\api\admin\inventory\[productId]\threshold\route.ts
```text
   15:     if (!productId) {
   16:       return NextResponse.json(
   17:         { error: "Product ID is required." },
   18:         { status: 400 }
   19:       );
```
```text
   52:         updated_at: new Date().toISOString(),
   53:       })
   54:       .eq("product_id", productId)
   55:       .select(`
   56:         product_id,
```

### app\api\admin\products\suggestions\route.ts
```text
    1: import { NextResponse } from "next/server";
    2: import { getAdminUser } from "@/lib/admin/auth";
    3: import { getAdminProductSuggestions } from "@/lib/admin/products/queries";
    4: 
    5: const noStoreHeaders = {
```
```text
   22:     if (query.length < 2 || query.length > 100) {
   23:       return NextResponse.json(
   24:         { products: [] },
   25:         { headers: noStoreHeaders }
   26:       );
```
```text
   27:     }
   28: 
   29:     const products = await getAdminProductSuggestions(query);
   30: 
   31:     return NextResponse.json(
```
```text
   34:     );
   35:   } catch (error) {
   36:     console.error("ADMIN PRODUCT SUGGESTIONS ERROR:", error);
   37: 
   38:     return NextResponse.json(
```

Files with matches: 20

## Categories and product-category relationships

### app\admin\categories\page.tsx
```text
    3:   getAdminCategories,
    4:   getAdminSubcategories,
    5: } from "@/lib/admin/categories/queries";
    6: 
    7: export default async function CategoriesPage() {
```
```text
   16:         <div>
   17:           <h2 className="text-2xl font-semibold">
   18:             Categories
   19:           </h2>
   20: 
```
```text
   25: 
   26:         <Link
   27:           href="/admin/categories/new"
   28:           className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white"
   29:         >
```
```text
   33: 
   34:       <div className="space-y-6">
   35:         {categories.map((category) => {
   36:           const categorySubcategories =
   37:             subcategories.filter(
```

### app\admin\categories\new\page.tsx
```text
    1: import Link from "next/link";
    2: import CategoryForm from "@/components/categories/CategoryForm";
    3: 
    4: export default function NewCategoryPage() {
```
```text
    7:       <div className="mb-8">
    8:         <Link
    9:           href="/admin/categories"
   10:           className="text-sm underline"
   11:         >
```

### app\admin\categories\[id]\page.tsx
```text
    3: import {
    4:   getAdminCategory,
    5: } from "@/lib/admin/categories/queries";
    6: import CategoryEditForm from "@/components/categories/CategoryEditForm";
    7: 
```
```text
   23:       <div className="mb-8">
   24:         <Link
   25:           href="/admin/categories"
   26:           className="text-sm underline"
   27:         >
```

### app\admin\categories\[id]\subcategories\new\page.tsx
```text
    3: import {
    4:   getAdminCategory,
    5: } from "@/lib/admin/categories/queries";
    6: import SubcategoryForm from "@/components/categories/subcategories/SubcategoryForm";
    7: 
```
```text
   23:       <div className="mb-8">
   24:         <Link
   25:           href={`/admin/categories/${category.id}`}
   26:           className="text-sm underline"
   27:         >
```
```text
   30: 
   31:         <h2 className="mt-4 text-2xl font-semibold">
   32:           Add Subcategory
   33:         </h2>
   34: 
```
```text
   42:       </div>
   43: 
   44:       <SubcategoryForm categoryId={category.id} />
   45:     </div>
   46:   );
```

### app\admin\categories\[id]\subcategories\[subcategoryId]\page.tsx
```text
    3: import {
    4:   getAdminCategory,
    5:   getAdminSubcategory,
    6: } from "@/lib/admin/categories/queries";
    7: import SubcategoryEditForm from "@/components/categories/subcategories/SubcategoryEditForm";
```
```text
   12:   params: Promise<{
   13:     id: string;
   14:     subcategoryId: string;
   15:   }>;
   16: }) {
```
```text
   17:   const { id, subcategoryId } = await params;
   18: 
   19:   const [category, subcategory] = await Promise.all([
   20:     getAdminCategory(id),
   21:     getAdminSubcategory(subcategoryId),
```
```text
   22:   ]);
   23: 
   24:   if (!category || !subcategory) {
   25:     notFound();
   26:   }
```

### app\admin\homepage\page.tsx
```text
    8:   getAdminCategoryBanners,
    9: } from "@/lib/admin/collection-banners/queries";
   10: import { getAdminCategories } from "@/lib/admin/categories/queries";
   11: 
   12: export default async function AdminHomepagePage() {
```
```text
   34: 
   35:   const categoryBannerById = new Map(
   36:     categoryBanners.map((banner) => [banner.category_id, banner])
   37:   );
   38: 
```
```text
  191:           }}
  192:         >
  193:           {categories.map((category) => (
  194:             <CategoryBannerEditor
  195:               key={category.id}
```

### app\admin\products\page.tsx
```text
    9:   getAdminCategories,
   10:   getAdminSubcategories,
   11: } from "@/lib/admin/categories/queries";
   12: 
   13: export default async function ProductsPage({
```
```text
   17:     search?: string;
   18:     category?: string;
   19:     subcategory?: string;
   20:     limit?: string;
   21:   }>;
```
```text
   29:     typeof params.category === "string" ? params.category : "";
   30: 
   31:   const subcategoryId =
   32:     typeof params.subcategory === "string"
   33:       ? params.subcategory
```
```text
   43:       : 10;
   44: 
   45:   const [products, categories, subcategories, catalogProductRows] = await Promise.all([
   46:     getAdminProducts({
   47:       search,
```

### app\admin\products\@modal\(.)new\page.tsx
```text
    5:   getAdminCategories,
    6:   getAdminSubcategories,
    7: } from "@/lib/admin/categories/queries";
    8: 
    9: export default async function NewProductModalPage({
```
```text
   13: }) {
   14:   const params = await searchParams;
   15:   const [cloneProduct, categories, subcategories] = await Promise.all([
   16:     params.clone ? getAdminProduct(params.clone) : Promise.resolve(null),
   17:     getAdminCategories(),
```
```text
   47:         <div className="overflow-y-auto p-6">
   48:           <ProductForm
   49:             categories={categories}
   50:             subcategories={subcategories}
   51:             cloneProduct={cloneProduct}
```

### app\admin\products\@modal\(.)[id]\page.tsx
```text
    4:   getAdminCategories,
    5:   getAdminSubcategories,
    6: } from "@/lib/admin/categories/queries";
    7: import { getAdminProduct } from "@/lib/admin/products/queries";
    8: 
```
```text
   14:   const { id } = await params;
   15: 
   16:   const [product, categories, subcategories] = await Promise.all([
   17:     getAdminProduct(id),
   18:     getAdminCategories(),
```
```text
   58:             product={{
   59:               id: product.id,
   60:               category_id: product.category_id,
   61:               subcategory_id: product.subcategory_id,
   62:               name: product.name,
```
```text
   74:               images: product.product_images ?? [],
   75:             }}
   76:             categories={categories}
   77:             subcategories={subcategories}
   78:           />
```

### app\admin\products\navbar-modification\page.tsx
```text
    4:   getAdminCategories,
    5:   getAdminSubcategories,
    6: } from "@/lib/admin/categories/queries";
    7: import { getNavbarCustomization } from "@/lib/admin/navbar-modification/queries";
    8: import type { NavbarItem } from "@/lib/admin/navbar-modification/queries";
```
```text
    9: 
   10: export default async function NavbarModificationPage() {
   11:   const [categories, subcategories] = await Promise.all([
   12:     getAdminCategories(),
   13:     getAdminSubcategories(),
```
```text
   22:     },
   23: 
   24:     ...categories
   25:       .filter((category) => category.is_active)
   26:       .map((category) => ({
```
```text
   51:       <NavbarModificationManager
   52:         initialConfig={config}
   53:         categories={categories}
   54:         subcategories={subcategories}
   55:       />
```

### app\admin\products\new\page.tsx
```text
   13:     : null;
   14: 
   15:   const [categories, subcategories] = await Promise.all([
   16:     getAdminCategories(),
   17:     getAdminSubcategories(),
```
```text
   28: 
   29:       <ProductForm
   30:         categories={categories}
   31:         subcategories={subcategories}
   32:         cloneProduct={cloneProduct}
```

### app\admin\products\ordering\page.tsx
```text
    3: 
    4: export default async function ProductOrderingPage() {
    5:   const { products, categories, subcategories, config } =
    6:     await getProductOrderingData();
    7: 
```
```text
   10:       <ProductOrderingManager
   11:         products={products}
   12:         categories={categories}
   13:         subcategories={subcategories}
   14:         config={config}
```

### app\admin\products\[id]\page.tsx
```text
   14:   const { id } = await params;
   15: 
   16:   const [product, categories, subcategories] = await Promise.all([
   17:     getAdminProduct(id),
   18:     getAdminCategories(),
```
```text
   46:             : [],
   47:         }}
   48:         categories={categories}
   49:         subcategories={subcategories}
   50:       />
```

### app\admin\storefront\new\page.tsx
```text
    1: import Link from "next/link";
    2: import StorefrontNavCardForm from "@/components/storefront/StorefrontNavCardForm";
    3: import { getAdminCategories, getAdminSubcategories } from "@/lib/admin/categories/queries";
    4: import { getAdminProducts } from "@/lib/admin/products/queries";
    5: 
```
```text
   31: 
   32:       <StorefrontNavCardForm
   33:         categories={categories}
   34:         subcategories={subcategories}
   35:         products={products}
```

### components\categories\CategoryEditForm.tsx
```text
   66:   }, [imageFile, imageUrl]);
   67: 
   68:   // CATEGORY_SUBCATEGORY_CHECK
   69:   useEffect(() => {
   70:     let cancelled = false;
```
```text
   74:         .from("subcategories")
   75:         .select("id")
   76:         .eq("category_id", category.id)
   77:         .limit(1);
   78: 
```
```text
   80: 
   81:       if (error) {
   82:         console.error("Category subcategory check error:", error);
   83:         setHasSubcategories(null);
   84:         return;
```
```text
  138:       const {
  139:         data: currentSubcategories,
  140:         error: subcategoryError,
  141:       } = await supabase
  142:         .from("subcategories")
```

### components\categories\CategoryForm.tsx
```text
  101:       // 1. Create the category first so we have its UUID.
  102:       const { data: category, error: insertError } = await supabase
  103:         .from("categories")
  104:         .insert({
  105:           name: cleanName,
```
```text
  134:             : optimizedImageFile.name.split(".").pop()?.toLowerCase() || "webp";
  135: 
  136:         const path = `categories/${createdCategoryId}/${Date.now()}.${extension}`;
  137: 
  138:         const { error: uploadError } = await supabase.storage
```
```text
  146:         if (uploadError) {
  147:           await supabase
  148:             .from("categories")
  149:             .delete()
  150:             .eq("id", createdCategoryId);
```
```text
  161:         // 3. Save the public image URL on the category.
  162:         const { error: imageUpdateError } = await supabase
  163:           .from("categories")
  164:           .update({
  165:             image_url: data.publicUrl,
```

### components\categories\subcategories\SubcategoryEditForm.tsx
```text
    5: import { createClient } from "@/lib/supabase/client";
    6: 
    7: type Subcategory = {
    8:   id: string;
    9:   category_id: string;
```
```text
   16: 
   17: type Props = {
   18:   subcategory: Subcategory;
   19: };
   20: 
```
```text
   25:   const supabase = createClient();
   26: 
   27:   const [name, setName] = useState(subcategory.name);
   28:   const [slug, setSlug] = useState(subcategory.slug);
   29:   const [description, setDescription] = useState(
```
```text
   31:   );
   32:   const [displayOrder, setDisplayOrder] = useState(
   33:     String(subcategory.display_order)
   34:   );
   35: 
```

### components\categories\subcategories\SubcategoryForm.tsx
```text
    9: };
   10: 
   11: export default function SubcategoryForm({
   12:   categoryId,
   13: }: Props) {
```
```text
   50: 
   51:     if (!cleanName) {
   52:       setError("Subcategory name is required.");
   53:       return;
   54:     }
```
```text
   55: 
   56:     if (!cleanSlug) {
   57:       setError("Subcategory slug is required.");
   58:       return;
   59:     }
```
```text
   78:       .from("subcategories")
   79:       .insert({
   80:         category_id: categoryId,
   81:         name: cleanName,
   82:         slug: cleanSlug,
```

### components\collection-banners\CategoryBannerEditor.tsx
```text
   14: type CategoryBanner = {
   15:   id: string;
   16:   category_id: string;
   17:   image_url: string;
   18:   alt_text: string | null;
```
```text
   96:     try {
   97:       const optimizedFile = await prepareImageForUpload(file, "banner");
   98:       const path = `categories/banners/${category.slug}/${Date.now()}.${getExtension(optimizedFile)}`;
   99: 
  100:       const { error: uploadError } = await supabase.storage
```
```text
  121:           {
  122:             ...(banner?.id ? { id: banner.id } : {}),
  123:             category_id: category.id,
  124:             image_url: publicUrl,
  125:             alt_text: altText || null,
```
```text
  128:           },
  129:           {
  130:             onConflict: "category_id",
  131:           }
  132:         );
```

### components\extra-charges\ExtraChargesManager.tsx
```text
    7: 
    8: type Category = { id: string; name: string };
    9: type Subcategory = { id: string; name: string; category_id: string };
   10: 
   11: type ExtraChargeRule = {
```
```text
   13:   label: string;
   14:   categoryId: string;
   15:   subcategoryId: string;
   16:   amount: number;
   17:   application: "per_item" | "once_per_order";
```
```text
   69:             label: asText(item.label),
   70:             categoryId: asText(item.categoryId),
   71:             subcategoryId: asText(item.subcategoryId),
   72:             amount: asMoney(item.amount),
   73:             application:
```
```text
  122: export default function ExtraChargesManager() {
  123:   const [config, setConfig] = useState<PricingConfig>(defaultConfig());
  124:   const [categories, setCategories] = useState<Category[]>([]);
  125:   const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  126:   const [loading, setLoading] = useState(true);
```

Files with matches: 20

## Manual ordering, sorting and drag-and-drop

### app\admin\categories\page.tsx
```text
  112:                             <span className="text-xs text-gray-500">
  113:                               Order:{" "}
  114:                               {subcategory.display_order}
  115:                             </span>
  116: 
```

### app\admin\storefront\page.tsx
```text
    1: import Link from "next/link";
    2: import StorefrontNavCardActions from "@/components/storefront/StorefrontNavCardActions";
    3: import StorefrontNavCardReorder from "@/components/storefront/StorefrontNavCardReorder";
    4: import { getAdminStorefrontNavCards } from "@/lib/admin/storefront/queries";
    5: 
```
```text
   30: 
   31:       <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
   32:         <StorefrontNavCardReorder cards={cards} />
   33:       </section>
   34: 
```
```text
   62: 
   63:                   <div className="mt-1 text-xs text-gray-500">
   64:                     Position {card.display_order + 1}
   65:                     {" Â· "}
   66:                     {card.card_type}
```

### app\admin\storefront\[id]\page.tsx
```text
   23:       href,
   24:       is_active,
   25:       display_order
   26:     `)
   27:     .eq("id", id)
```

### app\admin\wedding-return-gifts\page.tsx
```text
   27:     .from("wedding_return_gift_enquiries")
   28:     .select("id, bride_name, groom_name, contact_number, guest_range, gift_choice, status, admin_notes, created_at")
   29:     .order("created_at", { ascending: false });
   30: 
   31:   if (error) {
```

### components\announcements\AnnouncementsManager.tsx
```text
   69:   sectionType: string,
   70:   description: string,
   71:   displayOrder: number,
   72: ) {
   73:   const supabase = createClient();
```
```text
   87:         section_type: sectionType,
   88:         description,
   89:         display_order: displayOrder,
   90:         is_active: true,
   91:       })
```
```text
   99:       section_type: sectionType,
  100:       description,
  101:       display_order: displayOrder,
  102:       is_active: true,
  103:     });
```

### components\categories\subcategories\SubcategoryEditForm.tsx
```text
   11:   slug: string;
   12:   description: string | null;
   13:   display_order: number;
   14:   is_active: boolean;
   15: };
```
```text
   30:     subcategory.description ?? ""
   31:   );
   32:   const [displayOrder, setDisplayOrder] = useState(
   33:     String(subcategory.display_order)
   34:   );
```
```text
   53:     const cleanSlug = slug.trim().toLowerCase();
   54:     const cleanDescription = description.trim();
   55:     const order = Number(displayOrder);
   56: 
   57:     // -----------------------------
```
```text
  135:       slug: cleanSlug,
  136:       description: cleanDescription || null,
  137:       display_order: order,
  138:       is_active: isActive,
  139:       updated_at: new Date().toISOString(),
```

### components\categories\subcategories\SubcategoryForm.tsx
```text
   18:   const [slug, setSlug] = useState("");
   19:   const [description, setDescription] = useState("");
   20:   const [displayOrder, setDisplayOrder] = useState("0");
   21:   const [isActive, setIsActive] = useState(true);
   22: 
```
```text
   47:     const cleanName = name.trim();
   48:     const cleanSlug = slug.trim().toLowerCase();
   49:     const order = Number(displayOrder);
   50: 
   51:     if (!cleanName) {
```
```text
   82:         slug: cleanSlug,
   83:         description: description.trim() || null,
   84:         display_order: order,
   85:         is_active: isActive,
   86:       });
```
```text
  170:             min="0"
  171:             step="1"
  172:             value={displayOrder}
  173:             onChange={(event) =>
  174:               setDisplayOrder(event.target.value)
```

### components\extra-charges\ExtraChargesManager.tsx
```text
  144:               .from("categories")
  145:               .select("id,name")
  146:               .order("name"),
  147:             supabase
  148:               .from("subcategories")
```
```text
  337:             section_type: "checkout_pricing_config",
  338:             description: JSON.stringify(payload),
  339:             display_order: 990,
  340:             is_active: true,
  341:           })
```
```text
  348:           section_type: "checkout_pricing_config",
  349:           description: JSON.stringify(payload),
  350:           display_order: 990,
  351:           is_active: true,
  352:         });
```

### components\homepage-banners\HomepagePromotionalBanners.tsx
```text
    8:     .from("homepage_banners")
    9:     .select("id, slot, image_url, alt_text, destination_url, is_active")
   10:     .order("slot", { ascending: true });
   11: 
   12:   const bannerMap = new Map(
```

### components\navbar-modification\NavbarModificationManager.tsx
```text
   20:   name: string;
   21:   slug: string;
   22:   display_order: number;
   23:   is_active: boolean;
   24: };
```
```text
   85:     }));
   86: 
   87:   const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
   88:   const [saving, setSaving] = useState(false);
   89:   const [message, setMessage] = useState("");
```
```text
  182:   }
  183: 
  184:   function handleDrop(
  185:     event: React.DragEvent<HTMLDivElement>,
  186:     targetIndex: number,
```
```text
  189: 
  190:     if (
  191:       draggedIndex === null ||
  192:       draggedIndex === targetIndex
  193:     ) {
```

### components\navbar-modification\SiteAppearanceManager.tsx
```text
   41:             description: JSON.stringify(payload),
   42:             section_type: "site_appearance",
   43:             display_order: 996,
   44:           })
   45:           .eq("id", existing.id);
```
```text
   56:             title: "Site Appearance",
   57:             description: JSON.stringify(payload),
   58:             display_order: 996,
   59:           });
   60: 
```

### components\product-card-modification\ProductCardModificationManager.tsx
```text
   79:             section_type: "product_card_styling",
   80:             description: payload,
   81:             display_order: 998,
   82:             is_active: true,
   83:           });
```

### components\product-ordering\ProductOrderingManager.tsx
```text
    7:   image_url: string;
    8:   alt_text: string | null;
    9:   display_order: number;
   10: };
   11: 
```
```text
   18:   subcategory_id: string | null;
   19:   is_active: boolean;
   20:   display_order: number | null;
   21:   product_images: ProductImage[] | null;
   22: };
```
```text
   94:     [...products].sort(
   95:       (a: Product, b: Product) =>
   96:         (a.display_order ?? Number.MAX_SAFE_INTEGER) -
   97:         (b.display_order ?? Number.MAX_SAFE_INTEGER)
   98:     )
```
```text
  103:   const [categoryFilter, setCategoryFilter] = useState<string>("");
  104:   const [subcategoryFilter, setSubcategoryFilter] = useState<string>("");
  105:   const [draggedId, setDraggedId] = useState<string | null>(null);
  106:   const [savingOrder, setSavingOrder] = useState<boolean>(false);
  107: 
```

### components\products\ProductEditForm.tsx
```text
   22:   slug: string;
   23:   is_active: boolean;
   24:   display_order: number;
   25: };
   26: 
```

### components\products\ProductForm.tsx
```text
   21:   slug: string;
   22:   is_active: boolean;
   23:   display_order: number;
   24: };
   25: 
```
```text
   27:   image_url: string;
   28:   alt_text: string | null;
   29:   display_order: number | null;
   30: };
   31: 
```
```text
  144:           .sort(
  145:             (a, b) =>
  146:               (a.display_order ?? Number.MAX_SAFE_INTEGER) -
  147:               (b.display_order ?? Number.MAX_SAFE_INTEGER),
  148:           )
```
```text
  371:             image_url: publicUrl,
  372:             alt_text: name.trim(),
  373:             display_order: index,
  374:           });
  375: 
```

### components\products\ProductImageManager.tsx
```text
   10:   image_url: string;
   11:   alt_text: string | null;
   12:   display_order: number;
   13:   created_at: string;
   14: };
```
```text
   63: function sortImages(images: ProductImage[]) {
   64:   return [...images].sort(
   65:     (a, b) => a.display_order - b.display_order
   66:   );
   67: }
```
```text
  188:           ? Math.max(
  189:               ...orderedImages.map(
  190:                 (image) => image.display_order
  191:               )
  192:             ) + 1
```
```text
  206:               image_url: publicUrl,
  207:               alt_text: productName,
  208:               display_order: nextOrder,
  209:             })
  210:             .select(
```

### components\storefront\StorefrontNavCardEditForm.tsx
```text
   14:   href: string | null;
   15:   is_active: boolean;
   16:   display_order: number;
   17: };
   18: 
```
```text
   27:   const [title, setTitle] = useState(card.title);
   28:   const [href, setHref] = useState(card.href ?? "");
   29:   const [displayOrder, setDisplayOrder] = useState(
   30:     String(card.display_order)
   31:   );
```
```text
   57:     }
   58: 
   59:     const order = Number(displayOrder);
   60: 
   61:     if (!Number.isInteger(order) || order < 0) {
```
```text
  119:           image_url: finalImageUrl,
  120:           is_active: isActive,
  121:           display_order: order,
  122:           updated_at: new Date().toISOString(),
  123:         })
```

### components\storefront\StorefrontNavCardForm.tsx
```text
   49:   const [title, setTitle] = useState("");
   50:   const [href, setHref] = useState("");
   51:   const [displayOrder, setDisplayOrder] = useState("0");
   52:   const [isActive, setIsActive] = useState(true);
   53:   const [imageFile, setImageFile] = useState<File | null>(null);
```
```text
  170:     }
  171: 
  172:     const order = Number(displayOrder);
  173: 
  174:     if (!Number.isInteger(order) || order < 0) {
```
```text
  194:           href: href.trim() || null,
  195:           is_active: isActive,
  196:           display_order: order,
  197:         })
  198:         .select("id")
```
```text
  422:               min="0"
  423:               step="1"
  424:               value={displayOrder}
  425:               onChange={(event) =>
  426:                 setDisplayOrder(event.target.value)
```

### components\storefront\StorefrontNavCardReorder.tsx
```text
   11:   href: string | null;
   12:   is_active: boolean;
   13:   display_order: number;
   14: };
   15: 
```
```text
   18: };
   19: 
   20: export default function StorefrontNavCardReorder({ cards }: Props) {
   21:   const [orderedCards, setOrderedCards] = useState(() =>
   22:     [...cards].sort((a, b) => {
```
```text
   29:   );
   30: 
   31:   const [draggedId, setDraggedId] = useState<string | null>(null);
   32:   const [saving, setSaving] = useState(false);
   33:   const [message, setMessage] = useState("");
```
```text
   34:   const [error, setError] = useState("");
   35: 
   36:   function handleDragStart(id: string) {
   37:     setDraggedId(id);
   38:     setMessage("");
```

### lib\admin\bulk-orders\queries.ts
```text
   32:       )
   33:     `)
   34:     .order("created_at", { ascending: false });
   35: 
   36:   if (error) {
```

Files with matches: 20

## Product images and media storage

### app\globals.css
```text
   13: }
   14: 
   15: @media (prefers-color-scheme: dark) {
   16:   :root {
   17:     --background: #0a0a0a;
```

### app\page.tsx
```text
    1: import Image from "next/image";
    2: 
    3: export default function Home() {
```
```text
    5:     <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
    6:       <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
    7:         <Image
    8:           className="dark:invert h-5 w-[100px]"
    9:           src="/next.svg"
```
```text
   46:             rel="noopener noreferrer"
   47:           >
   48:             <Image
   49:               className="dark:invert h-[14px] w-4"
   50:               src="/vercel.svg"
```

### app\admin\layout.tsx
```text
  116:             <Link href="/admin/homepage">Homepage</Link>
  117: <Link
  118:               href="/admin/media"
  119:               className="block rounded-md px-3 py-2 text-sm hover:bg-gray-100"
  120:             >
```

### app\admin\bulk-orders\[id]\page.tsx
```text
  160:             <div>
  161:               <p className="text-gray-500">
  162:                 Reference Image
  163:               </p>
  164: 
```
```text
  176:                   />
  177:                   <span className="mt-2 block text-xs font-medium underline">
  178:                     Open full-size image
  179:                   </span>
  180:                 </a>
```
```text
  181:               ) : (
  182:                 <p className="font-medium">
  183:                   No reference image
  184:                 </p>
  185:               )}
```

### app\admin\custom-bags\[id]\page.tsx
```text
   97:       {request.reference_image_url && (
   98:         <section className="rounded-lg border bg-white p-6">
   99:           <h2 className="font-semibold">Reference Image</h2>
  100: 
  101:           <div className="mt-5 overflow-hidden rounded-lg border bg-gray-50">
```

### app\admin\homepage\page.tsx
```text
   74:         >
   75:           Manage the homepage hero, promotional banners, story
   76:           image and collection page banners without changing the
   77:           storefront code.
   78:         </p>
```

### app\admin\media\page.tsx
```text
    1: import MediaUploader from "@/components/media/MediaUploader";
    2: import MediaCard from "@/components/media/MediaCard";
    3: import { getAdminMedia } from "@/lib/admin/media/queries";
```
```text
    4: 
    5: export default async function MediaPage() {
    6:   const media = await getAdminMedia();
    7: 
    8:   return (
```
```text
   16:           }}
   17:         >
   18:           Media
   19:         </h1>
   20: 
```
```text
   25:       </div>
   26: 
   27:       <MediaUploader />
   28: 
   29:       <section>
```

### app\admin\products\@modal\(.)[id]\page.tsx
```text
   72:               minimum_order_quantity:
   73:                 product.minimum_order_quantity ?? 1,
   74:               images: product.product_images ?? [],
   75:             }}
   76:             categories={categories}
```

### app\admin\products\[id]\page.tsx
```text
   42:           quantity: inventory?.quantity ?? 0,
   43:           reservedQuantity: inventory?.reserved_quantity ?? 0,
   44:           images: Array.isArray(product.product_images)
   45:             ? product.product_images
   46:             : [],
```

### app\admin\storefront\page.tsx
```text
   40: 
   41:           <p className="mt-1 text-xs text-gray-500">
   42:             Edit card content, images, target URLs, and
   43:             activation status.
   44:           </p>
```

### components\categories\CategoryEditForm.tsx
```text
    1: "use client";
    2: 
    3: import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";
    4: 
    5: import { FormEvent, useEffect, useState } from "react";
```
```text
   23: 
   24: const ALLOWED_IMAGE_TYPES = [
   25:   "image/jpeg",
   26:   "image/png",
   27:   "image/webp",
```
```text
  101: 
  102:     if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
  103:       setError("Please select a JPG, PNG, WebP, or GIF image.");
  104:       return;
  105:     }
```
```text
  106: 
  107:     if (file.size > MAX_IMAGE_SIZE) {
  108:       setError("Source image must be 25 MB or less; optimized upload limit is 5 MB.");
  109:       return;
  110:     }
```

### components\categories\CategoryForm.tsx
```text
    1: "use client";
    2: 
    3: import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";
    4: 
    5: import { FormEvent, useState } from "react";
```
```text
   10: 
   11: const ALLOWED_IMAGE_TYPES = [
   12:   "image/jpeg",
   13:   "image/png",
   14:   "image/webp",
```
```text
   51: 
   52:     if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
   53:       setError("Please select a JPG, PNG, WebP, or GIF image.");
   54:       return;
   55:     }
```
```text
   56: 
   57:     if (file.size > MAX_IMAGE_SIZE) {
   58:       setError("Source image must be 25 MB or less; optimized upload limit is 5 MB.");
   59:       return;
   60:     }
```

### components\collection-banners\CategoryBannerEditor.tsx
```text
    1: "use client";
    2: 
    3: import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";
    4: 
    5: import { ChangeEvent, useState } from "react";
```
```text
   28: 
   29: const ALLOWED_IMAGE_TYPES = [
   30:   "image/jpeg",
   31:   "image/png",
   32:   "image/webp",
```
```text
   33: ];
   34: 
   35: function getStoragePath(fileUrl: string) {
   36:   const marker = "/storage/v1/object/public/storefront-media/";
   37:   const index = fileUrl.indexOf(marker);
```
```text
   45: 
   46: function getExtension(file: File) {
   47:   if (file.type === "image/jpeg") return "jpg";
   48:   if (file.type === "image/png") return "png";
   49:   return "webp";
```

### components\collection-banners\CollectionBannerEditor.tsx
```text
    1: "use client";
    2: 
    3: import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";
    4: 
    5: import { useState } from "react";
```
```text
   19: };
   20: 
   21: function getStoragePath(fileUrl: string) {
   22:   const marker = "/storage/v1/object/public/storefront-media/";
   23:   const index = fileUrl.indexOf(marker);
```
```text
   40:   const [isActive, setIsActive] = useState(banner?.is_active ?? true);
   41: 
   42:   const [uploading, setUploading] = useState(false);
   43:   const [saving, setSaving] = useState(false);
   44:   const [removing, setRemoving] = useState(false);
```
```text
   45:   const [message, setMessage] = useState("");
   46: 
   47:   async function handleUpload(
   48:     event: React.ChangeEvent<HTMLInputElement>
   49:   ) {
```

### components\homepage\HomepageSectionEditor.tsx
```text
    1: "use client";
    2: 
    3: import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";
    4: 
    5: import { useState } from "react";
```
```text
   34:   const [mediaUrl, setMediaUrl] = useState(section.media_url);
   35:   const [saving, setSaving] = useState(false);
   36:   const [uploading, setUploading] = useState(false);
   37:   const [message, setMessage] = useState("");
   38: 
```
```text
   45: 
   46:     const allowedTypes = [
   47:       "image/jpeg",
   48:       "image/png",
   49:       "image/webp",
```
```text
   52: 
   53:     if (!allowedTypes.includes(file.type)) {
   54:       setMessage("Please upload JPG, PNG, WebP or GIF.");
   55:       return;
   56:     }
```

### components\homepage-banners\HomepageBannerEditor.tsx
```text
    1: "use client";
    2: 
    3: import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";
    4: 
    5: import { useState } from "react";
```
```text
   20: };
   21: 
   22: function getStoragePath(fileUrl: string) {
   23:   const marker = "/storage/v1/object/public/storefront-media/";
   24:   const index = fileUrl.indexOf(marker);
```
```text
   52:   );
   53: 
   54:   const [uploading, setUploading] = useState(false);
   55:   const [saving, setSaving] = useState(false);
   56:   const [removing, setRemoving] = useState(false);
```
```text
   57:   const [message, setMessage] = useState("");
   58: 
   59:   async function handleUpload(
   60:     event: React.ChangeEvent<HTMLInputElement>
   61:   ) {
```

### components\homepage-banners\HomepagePromotionalBanners.tsx
```text
   19:         <h2 className="text-xl font-semibold">Homepage Promotional Banners</h2>
   20:         <p className="mt-1 text-sm text-gray-500">
   21:           Upload up to 4 banners. Active banners automatically appear and rotate
   22:           on the storefront homepage.
   23:         </p>
```

### components\media\MediaActions.tsx
```text
   10: };
   11: 
   12: function getStoragePath(fileUrl: string) {
   13:   const marker = "/storage/v1/object/public/storefront-media/";
   14: 
```
```text
   51:         error instanceof Error
   52:           ? error.message
   53:           : "Failed to update media."
   54:       );
   55:     } finally {
```
```text
   61:     if (
   62:       !window.confirm(
   63:         "Delete this media permanently? This cannot be undone."
   64:       )
   65:     ) {
```
```text
   70: 
   71:     try {
   72:       const storagePath = getStoragePath(fileUrl);
   73: 
   74:       if (storagePath) {
```

### components\media\MediaCard.tsx
```text
    1: import MediaActions from "@/components/media/MediaActions";
    2: import type { StorefrontMedia } from "@/lib/admin/media/queries";
    3: 
```
```text
   16: }
   17: 
   18: export default function MediaCard({ media }: Props) {
   19:   return (
   20:     <article
```
```text
   35:         }}
   36:       >
   37:         {media.media_type === "video" ? (
   38:           <video
   39:             src={media.file_url}
```
```text
   49:         ) : (
   50:           <img
   51:             src={media.file_url}
   52:             alt={media.alt_text || media.title}
   53:             style={{
```

### components\media\MediaUploader.tsx
```text
    1: "use client";
    2: 
    3: import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";
    4: 
    5: import { useRef, useState } from "react";
```
```text
   11: 
   12: const IMAGE_TYPES = [
   13:   "image/jpeg",
   14:   "image/png",
   15:   "image/webp",
```
```text
   23: ];
   24: 
   25: export default function MediaUploader() {
   26:   const router = useRouter();
   27:   const fileRef = useRef<HTMLInputElement>(null);
```
```text
   31:   const [altText, setAltText] = useState("");
   32:   const [file, setFile] = useState<File | null>(null);
   33:   const [isUploading, setIsUploading] = useState(false);
   34:   const [message, setMessage] = useState("");
   35: 
```

Files with matches: 20

## Database schema, functions, indexes and RLS evidence

### supabase\migrations\202609100002_create_homepage_banners.sql
```text
    1: create table if not exists public.homepage_banners (
    2:   id uuid primary key default gen_random_uuid(),
    3:   slot integer not null unique
```
```text
   10: );
   11: 
   12: create index if not exists homepage_banners_active_slot_idx
   13:   on public.homepage_banners (is_active, slot);
   14: 
```
```text
   18: on public.homepage_banners;
   19: 
   20: create policy "Public can view active homepage banners"
   21: on public.homepage_banners
   22: for select
```
```text
   27: on public.homepage_banners;
   28: 
   29: create policy "Admins can view homepage banners"
   30: on public.homepage_banners
   31: for select
```

### supabase\migrations\202609100003_add_homepage_banner_destination_url.sql
```text
    1: alter table public.homepage_banners
    2: add column if not exists destination_url text;
```

Files with matches: 2

## Authorization and admin access in relevant implementation

### app\admin\bulk-orders\[id]\page.tsx
```text
    1: import Link from "next/link";
    2: import { getAdminBulkOrderEnquiry } from "@/lib/admin/bulk-orders/queries";
    3: import BulkOrderStatusForm from "@/components/bulk-orders/BulkOrderStatusForm";
    4: 
```
```text
    9: }) {
   10:   const { id } = await params;
   11:   const enquiry = await getAdminBulkOrderEnquiry(id);
   12: 
   13:   return (
```
```text
   15:       <div>
   16:         <Link
   17:           href="/admin/bulk-orders"
   18:           className="text-sm underline"
   19:         >
```

### app\admin\bulk-orders\page.tsx
```text
    1: import Link from "next/link";
    2: import { getAdminBulkOrderEnquiries } from "@/lib/admin/bulk-orders/queries";
    3: 
    4: const statusLabels: Record<string, string> = {
```
```text
   10: };
   11: 
   12: export default async function AdminBulkOrdersPage() {
   13:   const enquiries = await getAdminBulkOrderEnquiries();
   14: 
```
```text
   43: 
   44:         <Link
   45:           href="/admin"
   46:           className="rounded-md border px-4 py-2 text-sm font-medium"
   47:         >
```

### app\admin\categories\[id]\page.tsx
```text
    2: import { notFound } from "next/navigation";
    3: import {
    4:   getAdminCategory,
    5: } from "@/lib/admin/categories/queries";
    6: import CategoryEditForm from "@/components/categories/CategoryEditForm";
```
```text
   13:   const { id } = await params;
   14: 
   15:   const category = await getAdminCategory(id);
   16: 
   17:   if (!category) {
```
```text
   23:       <div className="mb-8">
   24:         <Link
   25:           href="/admin/categories"
   26:           className="text-sm underline"
   27:         >
```

### app\admin\categories\[id]\subcategories\[subcategoryId]\page.tsx
```text
    2: import { notFound } from "next/navigation";
    3: import {
    4:   getAdminCategory,
    5:   getAdminSubcategory,
    6: } from "@/lib/admin/categories/queries";
```
```text
   18: 
   19:   const [category, subcategory] = await Promise.all([
   20:     getAdminCategory(id),
   21:     getAdminSubcategory(subcategoryId),
   22:   ]);
```
```text
   36:       <div className="mb-8">
   37:         <Link
   38:           href={`/admin/categories/${category.id}`}
   39:           className="text-sm underline"
   40:         >
```

### app\admin\categories\[id]\subcategories\new\page.tsx
```text
    2: import { notFound } from "next/navigation";
    3: import {
    4:   getAdminCategory,
    5: } from "@/lib/admin/categories/queries";
    6: import SubcategoryForm from "@/components/categories/subcategories/SubcategoryForm";
```
```text
   13:   const { id } = await params;
   14: 
   15:   const category = await getAdminCategory(id);
   16: 
   17:   if (!category) {
```
```text
   23:       <div className="mb-8">
   24:         <Link
   25:           href={`/admin/categories/${category.id}`}
   26:           className="text-sm underline"
   27:         >
```

### app\admin\categories\new\page.tsx
```text
    7:       <div className="mb-8">
    8:         <Link
    9:           href="/admin/categories"
   10:           className="text-sm underline"
   11:         >
```

### app\admin\categories\page.tsx
```text
    1: import Link from "next/link";
    2: import {
    3:   getAdminCategories,
    4:   getAdminSubcategories,
    5: } from "@/lib/admin/categories/queries";
```
```text
    7: export default async function CategoriesPage() {
    8:   const [categories, subcategories] = await Promise.all([
    9:     getAdminCategories(),
   10:     getAdminSubcategories(),
   11:   ]);
```
```text
   25: 
   26:         <Link
   27:           href="/admin/categories/new"
   28:           className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white"
   29:         >
```

### app\admin\inventory\[productId]\page.tsx
```text
    7:   getInventoryHistory,
    8:   getInventoryProduct,
    9: } from "@/lib/admin/inventory/queries";
   10: 
   11: export default async function InventoryDetailPage({
```

### app\admin\inventory\page.tsx
```text
    1: import Link from "next/link";
    2: import { getAdminInventory } from "@/lib/admin/inventory/queries";
    3: 
    4: export default async function InventoryPage() {
```
```text
   29: 
   30:         <Link
   31:           href="/admin"
   32:           className="rounded-md border px-4 py-2 text-sm font-medium"
   33:         >
```
```text
  172:                     <td className="px-5 py-4">
  173:                       <Link
  174:                         href={`/admin/inventory/${item.product_id}`}
  175:                         className="font-medium underline"
  176:                       >
```

### app\admin\media\page.tsx
```text
    1: import MediaUploader from "@/components/media/MediaUploader";
    2: import MediaCard from "@/components/media/MediaCard";
    3: import { getAdminMedia } from "@/lib/admin/media/queries";
    4: 
    5: export default async function MediaPage() {
```

### app\admin\orders\[id]\page.tsx
```text
    1: import Link from "next/link";
    2: import { notFound } from "next/navigation";
    3: import { getAdminOrder } from "@/lib/admin/orders/queries";
    4: 
    5: export default async function AdminOrderDetailPage({
```
```text
   10:   const { id } = await params;
   11: 
   12:   const order = await getAdminOrder(id);
   13: 
   14:   if (!order) {
```
```text
   42: 
   43:         <Link
   44:           href="/admin/orders"
   45:           className="rounded-md border px-4 py-2 text-sm font-medium"
   46:         >
```

### app\admin\orders\page.tsx
```text
    1: import Link from "next/link";
    2: import { getAdminOrders } from "@/lib/admin/orders/queries";
    3: 
    4: export default async function AdminOrdersPage() {
```
```text
   32: 
   33:         <Link
   34:           href="/admin"
   35:           className="rounded-md border px-4 py-2 text-sm font-medium"
   36:         >
```
```text
  186:                     <td className="px-5 py-4">
  187:                       <Link
  188:                         href={`/admin/orders/${order.id}`}
  189:                         className="font-medium underline"
  190:                       >
```

### app\admin\products\@modal\(.)[id]\page.tsx
```text
    2: import ProductEditForm from "@/components/products/ProductEditForm";
    3: import {
    4:   getAdminCategories,
    5:   getAdminSubcategories,
    6: } from "@/lib/admin/categories/queries";
```
```text
   15: 
   16:   const [product, categories, subcategories] = await Promise.all([
   17:     getAdminProduct(id),
   18:     getAdminCategories(),
   19:     getAdminSubcategories(),
```
```text
   31:     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
   32:       <div
   33:         role="dialog"
   34:         aria-modal="true"
   35:         aria-labelledby="edit-product-modal-title"
```

### app\admin\products\@modal\(.)new\page.tsx
```text
    1: import Link from "next/link";
    2: import ProductForm from "@/components/products/ProductForm";
    3: import { getAdminProduct } from "@/lib/admin/products/queries";
    4: import {
    5:   getAdminCategories,
```
```text
   14:   const params = await searchParams;
   15:   const [cloneProduct, categories, subcategories] = await Promise.all([
   16:     params.clone ? getAdminProduct(params.clone) : Promise.resolve(null),
   17:     getAdminCategories(),
   18:     getAdminSubcategories(),
```
```text
   22:     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
   23:       <div
   24:         role="dialog"
   25:         aria-modal="true"
   26:         aria-labelledby="add-product-modal-title"
```

### app\admin\products\[id]\page.tsx
```text
    1: import { notFound } from "next/navigation";
    2: import {
    3:   getAdminCategories,
    4:   getAdminProduct,
    5:   getAdminSubcategories,
```
```text
   15: 
   16:   const [product, categories, subcategories] = await Promise.all([
   17:     getAdminProduct(id),
   18:     getAdminCategories(),
   19:     getAdminSubcategories(),
```

Files with matches: 15

## New admin workspace snapshot

- Project: admin-panel
- Next.js requirement: 16.3.1
- React requirement: 19.2.8
- React DOM requirement: 19.2.8

### Existing workspace files
- .gitignore
- app\favicon.ico
- app\globals.css
- app\layout.tsx
- app\page.tsx
- eslint.config.mjs
- next.config.ts
- next-env.d.ts
- package.json
- postcss.config.mjs
- public\file.svg
- public\globe.svg
- public\next.svg
- public\vercel.svg
- public\window.svg
- README.md
- scripts\audit-product-catalogue.ps1
- tsconfig.json

## Audit limitations

- This report inspects repository files only. It does not connect to the live Supabase project.
- A policy or database object absent from local SQL files may still exist in the remote database.
- Source matches are evidence for manual review, not proof that a feature works correctly.
- No application source files, database objects or environment files were modified.
- REUSE / ADAPT / BUILD / FIX decisions should be made after reviewing the relevant excerpts.

## Next decision

Use this evidence to finalize the product catalogue implementation plan, including whether category-specific ordering can reuse an existing field or requires a focused database change.
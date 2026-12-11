# Product Management — Implementation Readiness Audit

Generated: 2026-10-31 22:36:06

## Safety and scope
- Read-only source inspection of the new workspace and old reference project.
- Does not read any `.env*` file or print environment variable values.
- Does not connect to Supabase, run SQL, install packages, or modify application source.
- Writes this report only under the new workspace `docs/audits/` directory.

## 1. Workspace and repository state
### NEW WORKSPACE
- Path: `C:\Users\ACER\Desktop\Global Admin\admin-panel`
- `.git` directory present: True
- Package: `admin-panel` version `0.1.0`
- Dependency `next`: `16.3.1`
- Dependency `react`: `19.2.8`
- Dependency `react-dom`: `19.2.8`
- Dependency `@supabase/ssr`: `^0.12.7`
- Dependency `@supabase/supabase-js`: `^2.118.0`
- package-lock.json present: True
- Source/config/document files scanned (excluding generated folders and env files): 25

### REFERENCE PROJECT
- Path: `C:\Users\ACER\Desktop\Global Admin\reference-reuse`
- `.git` directory present: False
- Package: `prakriti-maitri-admin` version `0.1.0`
- Dependency `next`: `16.3.1`
- Dependency `react`: `19.2.8`
- Dependency `react-dom`: `19.2.8`
- Dependency `@supabase/ssr`: `^0.12.4`
- Dependency `@supabase/supabase-js`: `^2.111.0`
- package-lock.json present: True
- Source/config/document files scanned (excluding generated folders and env files): 109

## 2. New workspace feature implementation check
- `lib/supabase/client.ts` (272 bytes)
- `lib/supabase/env.ts` (573 bytes)
- `lib/supabase/proxy.ts` (1495 bytes)
- `lib/supabase/server.ts` (794 bytes)
- `lib/admin/auth.ts` (917 bytes)
- `docs/audits/product-catalogue-reference-audit.md` (66236 bytes)
- `docs/audits/product-catalogue-source-review.md` (135884 bytes)
- `docs/audits/storefront-product-ordering-audit.md` (40819 bytes)

## 3. Reference implementation inventory
- Matching files: 36
- `app/admin/products/@modal/(.)[id]/page.tsx` (2729 bytes; 76 lines)
- `app/admin/products/@modal/(.)new/page.tsx` (1877 bytes; 53 lines)
- `app/admin/products/@modal/default.tsx` (56 bytes; 3 lines)
- `app/admin/products/[id]/page.tsx` (1348 bytes; 47 lines)
- `app/admin/products/announcements/page.tsx` (573 bytes; 16 lines)
- `app/admin/products/layout.tsx` (205 bytes; 14 lines)
- `app/admin/products/navbar-modification/page.tsx` (1587 bytes; 52 lines)
- `app/admin/products/new/page.tsx` (974 bytes; 31 lines)
- `app/admin/products/ordering/page.tsx` (580 bytes; 16 lines)
- `app/admin/products/page.tsx` (17562 bytes; 428 lines)
- `app/admin/products/product-card-modification/page.tsx` (472 bytes; 10 lines)
- `app/api/admin/products/suggestions/route.ts` (1161 bytes; 35 lines)
- `components/categories/CategoryEditForm.tsx` (10459 bytes; 331 lines)
- `components/categories/CategoryForm.tsx` (9178 bytes; 278 lines)
- `components/categories/subcategories/SubcategoryEditForm.tsx` (10058 bytes; 347 lines)
- `components/categories/subcategories/SubcategoryForm.tsx` (5733 bytes; 192 lines)
- `components/media/MediaActions.tsx` (3136 bytes; 114 lines)
- `components/media/MediaCard.tsx` (2496 bytes; 98 lines)
- `components/media/MediaUploader.tsx` (7138 bytes; 233 lines)
- `components/product-ordering/ProductOrderingManager.tsx` (36007 bytes; 935 lines)
- `components/products/ProductCatalogFilters.tsx` (2789 bytes; 92 lines)
- `components/products/ProductEditForm.tsx` (12493 bytes; 376 lines)
- `components/products/ProductForm.tsx` (19870 bytes; 611 lines)
- `components/products/ProductImageManager.tsx` (15557 bytes; 493 lines)
- `components/products/ProductImageUploader.tsx` (4546 bytes; 129 lines)
- `components/products/ProductRemovalAction.tsx` (5507 bytes; 176 lines)
- `components/products/ProductSearchInput.tsx` (6931 bytes; 208 lines)
- `lib/admin/categories/queries.ts` (2075 bytes; 92 lines)
- `lib/admin/inventory/queries.ts` (2400 bytes; 99 lines)
- `lib/admin/product-ordering/queries.ts` (3476 bytes; 107 lines)
- `lib/admin/products/queries.ts` (4326 bytes; 160 lines)
- `lib/supabase/client.ts` (229 bytes; 7 lines)
- `lib/supabase/server.ts` (727 bytes; 25 lines)
- `lib/utils/prepare-image-for-upload.ts` (4326 bytes; 124 lines)
- `supabase/migrations/202609100002_create_homepage_banners.sql` (1745 bytes; 49 lines)
- `supabase/migrations/202609100003_add_homepage_banner_destination_url.sql` (85 bytes; 2 lines)

## 4. Product/catalogue source excerpts from reference
These files are included for implementation review. Missing files are omitted and noted in the inventory above.

### `app/admin/products/page.tsx`
- Lines: 485 | Bytes: 17562
```
   1: import Link from "next/link";
   2: import {
   3:   getAdminProductCatalogCountRows,
   4:   getAdminProducts,
   5: } from "@/lib/admin/products/queries";
   6: import ProductSearchInput from "@/components/products/ProductSearchInput";
   7: import ProductCatalogFilters from "@/components/products/ProductCatalogFilters";
   8: import {
   9:   getAdminCategories,
  10:   getAdminSubcategories,
  11: } from "@/lib/admin/categories/queries";
  12:
  13: export default async function ProductsPage({
  14:   searchParams,
  15: }: {
  16:   searchParams: Promise<{
  17:     search?: string;
  18:     category?: string;
  19:     subcategory?: string;
  20:     limit?: string;
  21:   }>;
  22: }) {
  23:   const params = await searchParams;
  24:
  25:   const search =
  26:     typeof params.search === "string" ? params.search.trim() : "";
  27:
  28:   const categoryId =
  29:     typeof params.category === "string" ? params.category : "";
  30:
  31:   const subcategoryId =
  32:     typeof params.subcategory === "string"
  33:       ? params.subcategory
  34:       : "";
  35:
  36:   const requestedLimit =
  37:     typeof params.limit === "string"
  38:       ? Number.parseInt(params.limit, 10)
  39:       : 10;
  40:   const visibleLimit =
  41:     Number.isSafeInteger(requestedLimit) && requestedLimit > 0
  42:       ? requestedLimit
  43:       : 10;
  44:
  45:   const [products, categories, subcategories, catalogProductRows] = await Promise.all([
  46:     getAdminProducts({
  47:       search,
  48:       categoryId,
  49:       subcategoryId,
  50:     }),
  51:     getAdminCategories(),
  52:     getAdminSubcategories(),
  53:     getAdminProductCatalogCountRows(),
  54:   ]);
  55:
  56:   const visibleProducts = products.slice(0, visibleLimit);
  57:   const hasMoreProducts = visibleProducts.length < products.length;
  58:   const nextVisibleLimit = Math.min(visibleLimit + 10, products.length);
  59:   const viewMoreParams = new URLSearchParams();
  60:   if (search) viewMoreParams.set("search", search);
  61:   if (categoryId) viewMoreParams.set("category", categoryId);
  62:   if (subcategoryId) viewMoreParams.set("subcategory", subcategoryId);
  63:   viewMoreParams.set("limit", String(nextVisibleLimit));
  64:
  65:   const categoryProductCounts = new Map<string, number>();
  66:   const subcategoryProductCounts = new Map<string, number>();
  67:
  68:   for (const product of catalogProductRows) {
  69:     if (product.category_id) {
  70:       categoryProductCounts.set(
  71:         product.category_id,
  72:         (categoryProductCounts.get(product.category_id) ?? 0) + 1,
  73:       );
  74:     }
  75:
  76:     if (product.subcategory_id) {
  77:       subcategoryProductCounts.set(
  78:         product.subcategory_id,
  79:         (subcategoryProductCounts.get(product.subcategory_id) ?? 0) + 1,
  80:       );
  81:     }
  82:   }
  83:
  84:   return (
  85:     <div>
  86:       {/* Page Header */}
  87:       <div className="mb-8 flex items-center justify-between">
  88:         <div>
  89:           <h2 className="text-2xl font-semibold">Products</h2>
  90:           <p className="mt-1 text-sm text-gray-500">
  91:             Manage products, categories, pricing, status and inventory.
  92:           </p>
  93:         </div>
  94:
  95:         <div className="flex items-center gap-3">
  96:           <Link
  97:             href="/admin/categories/new"
  98:             className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
  99:           >
 100:             + Add Category
 101:           </Link>
 102:
 103:           <Link
 104:             href="/admin/products/new"
 105:             className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
 106:           >
 107:             + Add Product
 108:           </Link>
 109:         </div>
 110:       </div>
 111:
 112:       <section className="mb-8 grid gap-4 sm:grid-cols-3" aria-label="Catalog summary">
 113:         <div className="rounded-lg border bg-white p-5">
 114:           <p className="text-sm text-gray-500">Total categories</p>
 115:           <p className="mt-2 text-2xl font-semibold tabular-nums">{categories.length}</p>
 116:           <p className="mt-1 text-xs text-gray-500">Active and inactive categories</p>
 117:         </div>
 118:         <div className="rounded-lg border bg-white p-5">
 119:           <p className="text-sm text-gray-500">Total subcategories</p>
 120:           <p className="mt-2 text-2xl font-semibold tabular-nums">{subcategories.length}</p>
 121:           <p className="mt-1 text-xs text-gray-500">Across all categories</p>
 122:         </div>
 123:         <div className="rounded-lg border bg-white p-5">
 124:           <p className="text-sm text-gray-500">Total products</p>
 125:           <p className="mt-2 text-2xl font-semibold tabular-nums">{catalogProductRows.length}</p>
 126:           <p className="mt-1 text-xs text-gray-500">Across the full catalog</p>
 127:         </div>
 128:       </section>
 129:
 130:       {/* Categories & Subcategories */}
 131:       <section className="mb-8 rounded-lg border bg-white">
 132:         <div className="flex items-center justify-between border-b px-6 py-4">
 133:           <div>
 134:             <h3 className="font-semibold">Categories & Subcategories</h3>
 135:             <p className="mt-1 text-sm text-gray-500">
 136:               Manage the categories and subcategories used by your products.
 137:             </p>
 138:           </div>
 139:
 140:           <Link
 141:             href="/admin/categories"
 142:             className="text-sm font-medium text-gray-700 underline hover:text-black"
 143:           >
 144:             Manage All
 145:           </Link>
 146:         </div>
 147:
 148:         <div className="divide-y">
 149:           {categories.map((category) => {
 150:             const categorySubcategories = subcategories.filter(
 151:               (subcategory) =>
 152:                 subcategory.category_id === category.id
 153:             );
 154:
 155:             return (
 156:               <div key={category.id} className="px-6 py-5">
 157:                 {/* Category */}
 158:                 <div className="flex items-center justify-between">
 159:                   <div className="flex flex-wrap items-center gap-3">
 160:                     <div>
 161:                       <div className="font-medium">
 162:                         {category.name}
 163:                       </div>
 164:
 165:                       <div className="mt-1 text-xs text-gray-500">
 166:                         /{category.slug}
 167:                       </div>
 168:                     </div>
 169:
 170:                     <span
 171:                       className={`rounded-full px-2 py-1 text-xs ${
 172:                         category.is_active
 173:                           ? "bg-green-100 text-green-700"
 174:                           : "bg-gray-100 text-gray-600"
 175:                       }`}
 176:                     >
 177:                       {category.is_active ? "Active" : "Inactive"}
 178:                     </span>
 179:                     <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
 180:                       {categoryProductCounts.get(category.id) ?? 0} products
 181:                     </span>
 182:                     <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
 183:                       {categorySubcategories.length} subcategories
 184:                     </span>
 185:                   </div>
 186:
 187:                   <div className="flex items-center gap-4">
 188:                     <Link
 189:                       href={`/admin/categories/${category.id}/subcategories/new`}
 190:                       className="text-sm font-medium text-gray-700 underline hover:text-black"
 191:                     >
 192:                       + Add Subcategory
 193:                     </Link>
 194:
 195:                     <Link
 196:                       href={`/admin/categories/${category.id}`}
 197:                       className="text-sm font-medium underline"
 198:                     >
 199:                       Manage
 200:                     </Link>
 201:                   </div>
 202:                 </div>
 203:
 204:                 {/* Subcategories */}
 205:                 <div className="mt-4 ml-4 border-l pl-5">
 206:                   {categorySubcategories.length === 0 ? (
 207:                     <div className="text-sm text-gray-500">
 208:                       No subcategories.
 209:                     </div>
 210:                   ) : (
 211:                     <div className="space-y-3">
 212:                       {categorySubcategories.map((subcategory) => (
 213:                         <div
 214:                           key={subcategory.id}
 215:                           className="flex items-center justify-between rounded-md bg-gray-50 px-4 py-3"
 216:                         >
 217:                           <div>
 218:                             <div className="text-sm font-medium">
 219:                               {subcategory.name}
 220:                             </div>
 221:
 222:                             <div className="mt-1 text-xs text-gray-500">
 223:                               /{subcategory.slug}
 224:                             </div>
 225:                           </div>
 226:
 227:                           <div className="flex items-center gap-4">
 228:                             <span
 229:                               className={`rounded-full px-2 py-1 text-xs ${
 230:                                 subcategory.is_active
 231:                                   ? "bg-green-100 text-green-700"
 232:                                   : "bg-gray-100 text-gray-600"
 233:                               }`}
 234:                             >
 235:                               {subcategory.is_active
 236:                                 ? "Active"
 237:                                 : "Inactive"}
 238:                             </span>
 239:
 240:                             <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
 241:                               {subcategoryProductCounts.get(subcategory.id) ?? 0} products
 242:                             </span>
 243:                             <Link
 244:                            href={`/admin/categories/${category.id}/subcategories/${subcategory.id}`}
 245:                               className="text-sm font-medium underline"
 246:                             >
 247:                               Edit
 248:                             </Link>
 249:                           </div>
 250:                         </div>
 251:                       ))}
 252:                     </div>
 253:                   )}
 254:                 </div>
 255:               </div>
 256:             );
 257:           })}
 258:
 259:           {categories.length === 0 && (
 260:             <div className="px-6 py-10 text-center">
 261:               <p className="text-sm text-gray-500">
 262:                 No categories found.
 263:               </p>
 264:
 265:               <Link
 266:                 href="/admin/categories/new"
 267:                 className="mt-3 inline-block text-sm font-medium underline"
 268:               >
 269:                 + Add your first category
 270:               </Link>
 271:             </div>
 272:           )}
 273:         </div>
 274:       </section>
 275:
 276:       {/* Products */}
 277:       {/* Product Search & Filters */}
 278:       <form
 279:         action="/admin/products#product-list"
 280:         method="get"
 281:         className="mb-4 rounded-lg border bg-white p-4"
 282:       >
 283:         <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_auto]">
 284:           <div>
 285:             <label
 286:               htmlFor="admin-product-search"
 287:               className="mb-1 block text-sm font-medium"
 288:             >
 289:               Search product
 290:             </label>
 291:
 292:             <ProductSearchInput defaultValue={search} />
 293:           </div>
 294:
 295:           <ProductCatalogFilters
 296:             categories={categories}
 297:             subcategories={subcategories}
 298:             selectedCategoryId={categoryId}
 299:             selectedSubcategoryId={subcategoryId}
 300:           />
 301:
 302:
 303:
 304:           <div className="flex items-end gap-2">
 305:             <button
 306:               type="submit"
 307:               className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
 308:             >
 309:               Filter
 310:             </button>
 311:
 312:             {(search || categoryId || subcategoryId) && (
 313:               <Link
 314:                 href="/admin/products"
 315:                 className="rounded-md border px-4 py-2 text-sm font-medium text-gray-700"
 316:               >
 317:                 Clear
 318:               </Link>
 319:             )}
 320:           </div>
 321:         </div>
 322:
 323:         <p className="mt-3 text-xs text-gray-500">
 324:           Found {products.length} matching product
 325:           {products.length === 1 ? "" : "s"}.
 326:         </p>
 327:       </form>
 328:
 329:
 330:       <section id="product-list">
 331:         <div className="mb-4">
 332:           <h3 className="font-semibold">Products</h3>
 333:           <p className="mt-1 text-sm text-gray-500">
 334:             Manage product pricing, inventory and status.
 335:           </p>
 336:         </div>
 337:
 338:         <div className="overflow-hidden rounded-lg border bg-white">
 339:           <div className="overflow-x-auto">
 340:             <table className="w-full text-left text-sm">
 341:               <thead className="border-b bg-gray-50">
 342:                 <tr>
 343:                   <th className="px-5 py-3 font-medium">
 344:                     Product
 345:                   </th>
 346:
 347:                   <th className="px-5 py-3 font-medium">
 348:                     SKU
 349:                   </th>
 350:
 351:                   <th className="px-5 py-3 font-medium">
 352:                     Price
 353:                   </th>
 354:
 355:                   <th className="px-5 py-3 font-medium">
 356:                     Stock
 357:                   </th>
 358:
 359:                   <th className="px-5 py-3 font-medium">
 360:                     Status
 361:                   </th>
 362:
 363:                   <th className="px-5 py-3 font-medium">
 364:                     Action
 365:                   </th>
 366:                 </tr>
 367:               </thead>
 368:
 369:               <tbody className="divide-y">
 370:                 {visibleProducts.map((product) => {
 371:                   const inventory = Array.isArray(product.inventory)
 372:                     ? product.inventory[0]
 373:                     : product.inventory;
 374:
 375:                   const quantity = inventory?.quantity ?? 0;
 376:                   const reserved =
 377:                     inventory?.reserved_quantity ?? 0;
 378:
 379:                   const available = Math.max(
 380:                     quantity - reserved,
 381:                     0
 382:                   );
 383:
 384:                   return (
 385:                     <tr
 386:                       key={product.id}
 387:                       className="hover:bg-gray-50"
 388:                     >
 389:                       <td className="px-5 py-4">
 390:                         <div className="font-medium">
 391:                           {product.name}
 392:                         </div>
 393:
 394:                         <div className="text-xs text-gray-500">
 395:                           {product.slug}
 396:                         </div>
 397:                       </td>
 398:
 399:                       <td className="px-5 py-4 text-gray-600">
 400:                         {product.sku || "â€”"}
 401:                       </td>
 402:
 403:                       <td className="px-5 py-4">
 404:                         â‚¹
 405:                         {Number(product.price).toLocaleString(
 406:                           "en-IN"
 407:                         )}
 408:                       </td>
 409:
 410:                       <td className="px-5 py-4">
 411:                         <div>{available}</div>
 412:
 413:                         {reserved > 0 && (
 414:                           <div className="text-xs text-gray-500">
 415:                             {reserved} reserved
 416:                           </div>
 417:                         )}
 418:                       </td>
 419:
 420:                       <td className="px-5 py-4">
... TRUNCATED after 420 lines; file has 485 total lines.
```

### `app/admin/products/[id]/page.tsx`
- Lines: 53 | Bytes: 1348
```
   1: import { notFound } from "next/navigation";
   2: import {
   3:   getAdminCategories,
   4:   getAdminProduct,
   5:   getAdminSubcategories,
   6: } from "@/lib/admin/products/queries";
   7: import ProductEditForm from "@/components/products/ProductEditForm";
   8:
   9: export default async function EditProductPage({
  10:   params,
  11: }: {
  12:   params: Promise<{ id: string }>;
  13: }) {
  14:   const { id } = await params;
  15:
  16:   const [product, categories, subcategories] = await Promise.all([
  17:     getAdminProduct(id),
  18:     getAdminCategories(),
  19:     getAdminSubcategories(),
  20:   ]);
  21:
  22:   if (!product) {
  23:     notFound();
  24:   }
  25:
  26:   const inventory = Array.isArray(product.inventory)
  27:     ? product.inventory[0]
  28:     : product.inventory;
  29:
  30:   return (
  31:     <div>
  32:       <div className="mb-8">
  33:         <h2 className="text-2xl font-semibold">Edit Product</h2>
  34:         <p className="mt-1 text-sm text-gray-500">
  35:           Update product information and stock.
  36:         </p>
  37:       </div>
  38:
  39:       <ProductEditForm
  40:         product={{
  41:           ...product,
  42:           quantity: inventory?.quantity ?? 0,
  43:           reservedQuantity: inventory?.reserved_quantity ?? 0,
  44:           images: Array.isArray(product.product_images)
  45:             ? product.product_images
  46:             : [],
  47:         }}
  48:         categories={categories}
  49:         subcategories={subcategories}
  50:       />
  51:     </div>
  52:   );
  53: }
```

### `app/admin/products/new/page.tsx`
- Lines: 36 | Bytes: 974
```
   1: import { getAdminProduct, getAdminCategories, getAdminSubcategories } from "@/lib/admin/products/queries";
   2: import ProductForm from "@/components/products/ProductForm";
   3:
   4: export default async function NewProductPage({
   5:   searchParams,
   6: }: {
   7:   searchParams: Promise<{ clone?: string }>;
   8: }) {
   9:   const params = await searchParams;
  10:
  11:   const cloneProduct = params.clone
  12:     ? await getAdminProduct(params.clone)
  13:     : null;
  14:
  15:   const [categories, subcategories] = await Promise.all([
  16:     getAdminCategories(),
  17:     getAdminSubcategories(),
  18:   ]);
  19:
  20:   return (
  21:     <div>
  22:       <div className="mb-8">
  23:         <h2 className="text-2xl font-semibold">Add Product</h2>
  24:         <p className="mt-1 text-sm text-gray-500">
  25:           Add a new product to the Prakriti Maitri store.
  26:         </p>
  27:       </div>
  28:
  29:       <ProductForm
  30:         categories={categories}
  31:         subcategories={subcategories}
  32:         cloneProduct={cloneProduct}
  33:       />
  34:     </div>
  35:   );
  36: }
```

### `app/admin/products/ordering/page.tsx`
- Lines: 18 | Bytes: 580
```
   1: import ProductOrderingManager from "@/components/product-ordering/ProductOrderingManager";
   2: import { getProductOrderingData } from "@/lib/admin/product-ordering/queries";
   3:
   4: export default async function ProductOrderingPage() {
   5:   const { products, categories, subcategories, config } =
   6:     await getProductOrderingData();
   7:
   8:   return (
   9:     <main className="mx-auto max-w-7xl px-8 py-8">
  10:       <ProductOrderingManager
  11:         products={products}
  12:         categories={categories}
  13:         subcategories={subcategories}
  14:         config={config}
  15:       />
  16:     </main>
  17:   );
  18: }
```

### `app/admin/products/layout.tsx`
- Lines: 14 | Bytes: 205
```
   1: export default function ProductsLayout({
   2:   children,
   3:   modal,
   4: }: {
   5:   children: React.ReactNode;
   6:   modal: React.ReactNode;
   7: }) {
   8:   return (
   9:     <>
  10:       {children}
  11:       {modal}
  12:     </>
  13:   );
  14: }
```

### `app/admin/products/@modal/(.)new/page.tsx`
- Lines: 57 | Bytes: 1877
```
   1: import Link from "next/link";
   2: import ProductForm from "@/components/products/ProductForm";
   3: import { getAdminProduct } from "@/lib/admin/products/queries";
   4: import {
   5:   getAdminCategories,
   6:   getAdminSubcategories,
   7: } from "@/lib/admin/categories/queries";
   8:
   9: export default async function NewProductModalPage({
  10:   searchParams,
  11: }: {
  12:   searchParams: Promise<{ clone?: string }>;
  13: }) {
  14:   const params = await searchParams;
  15:   const [cloneProduct, categories, subcategories] = await Promise.all([
  16:     params.clone ? getAdminProduct(params.clone) : Promise.resolve(null),
  17:     getAdminCategories(),
  18:     getAdminSubcategories(),
  19:   ]);
  20:
  21:   return (
  22:     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
  23:       <div
  24:         role="dialog"
  25:         aria-modal="true"
  26:         aria-labelledby="add-product-modal-title"
  27:         className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-gray-50 shadow-2xl"
  28:       >
  29:         <div className="flex items-center justify-between border-b bg-white px-6 py-4">
  30:           <div>
  31:             <h2 id="add-product-modal-title" className="text-xl font-semibold">
  32:               Add Product
  33:             </h2>
  34:             <p className="mt-1 text-sm text-gray-500">
  35:               Create a new product and manage its inventory.
  36:             </p>
  37:           </div>
  38:
  39:           <Link
  40:             href="/admin/products"
  41:             className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
  42:           >
  43:             Close
  44:           </Link>
  45:         </div>
  46:
  47:         <div className="overflow-y-auto p-6">
  48:           <ProductForm
  49:             categories={categories}
  50:             subcategories={subcategories}
  51:             cloneProduct={cloneProduct}
  52:           />
  53:         </div>
  54:       </div>
  55:     </div>
  56:   );
  57: }
```

### `app/admin/products/@modal/(.)[id]/page.tsx`
- Lines: 83 | Bytes: 2729
```
   1: import { notFound } from "next/navigation";
   2: import ProductEditForm from "@/components/products/ProductEditForm";
   3: import {
   4:   getAdminCategories,
   5:   getAdminSubcategories,
   6: } from "@/lib/admin/categories/queries";
   7: import { getAdminProduct } from "@/lib/admin/products/queries";
   8:
   9: export default async function EditProductModalPage({
  10:   params,
  11: }: {
  12:   params: Promise<{ id: string }>;
  13: }) {
  14:   const { id } = await params;
  15:
  16:   const [product, categories, subcategories] = await Promise.all([
  17:     getAdminProduct(id),
  18:     getAdminCategories(),
  19:     getAdminSubcategories(),
  20:   ]);
  21:
  22:   if (!product) {
  23:     notFound();
  24:   }
  25:
  26:   const inventory = Array.isArray(product.inventory)
  27:     ? product.inventory[0]
  28:     : product.inventory;
  29:
  30:   return (
  31:     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
  32:       <div
  33:         role="dialog"
  34:         aria-modal="true"
  35:         aria-labelledby="edit-product-modal-title"
  36:         className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-gray-50 shadow-2xl"
  37:       >
  38:         <div className="flex items-center justify-between border-b bg-white px-6 py-4">
  39:           <div>
  40:             <h2 id="edit-product-modal-title" className="text-xl font-semibold">
  41:               Edit Product
  42:             </h2>
  43:             <p className="mt-1 text-sm text-gray-500">
  44:               Update product details, inventory and MOQ.
  45:             </p>
  46:           </div>
  47:
  48:           <a
  49:             href="/admin/products"
  50:             className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
  51:           >
  52:             Close
  53:           </a>
  54:         </div>
  55:
  56:         <div className="overflow-y-auto p-6">
  57:           <ProductEditForm
  58:             product={{
  59:               id: product.id,
  60:               category_id: product.category_id,
  61:               subcategory_id: product.subcategory_id,
  62:               name: product.name,
  63:               slug: product.slug,
  64:               description: product.description,
  65:               price: product.price,
  66:               compare_at_price: product.compare_at_price,
  67:               sku: product.sku,
  68:               short_description: product.short_description,
  69:               is_active: product.is_active,
  70:               quantity: inventory?.quantity ?? 0,
  71:               reservedQuantity: inventory?.reserved_quantity ?? 0,
  72:               minimum_order_quantity:
  73:                 product.minimum_order_quantity ?? 1,
  74:               images: product.product_images ?? [],
  75:             }}
  76:             categories={categories}
  77:             subcategories={subcategories}
  78:           />
  79:         </div>
  80:       </div>
  81:     </div>
  82:   );
  83: }
```

### `components/products/ProductForm.tsx`
- Lines: 705 | Bytes: 19870
```
   1: "use client";
   2:
   3: import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";
   4:
   5: import { FormEvent, useEffect, useMemo, useState } from "react";
   6: import { useRouter } from "next/navigation";
   7: import { createClient } from "@/lib/supabase/client";
   8: import ProductImageUploader from "@/components/products/ProductImageUploader";
   9:
  10: type Category = {
  11:   id: string;
  12:   name: string;
  13:   slug: string;
  14:   is_active: boolean;
  15: };
  16:
  17: type Subcategory = {
  18:   id: string;
  19:   category_id: string;
  20:   name: string;
  21:   slug: string;
  22:   is_active: boolean;
  23:   display_order: number;
  24: };
  25:
  26: type CloneProductImage = {
  27:   image_url: string;
  28:   alt_text: string | null;
  29:   display_order: number | null;
  30: };
  31:
  32: type CloneProduct = {
  33:   id: string;
  34:   category_id: string | null;
  35:   subcategory_id: string | null;
  36:   name: string;
  37:   slug: string;
  38:   short_description: string | null;
  39:   description: string | null;
  40:   price: number | string;
  41:   compare_at_price: number | string | null;
  42:   sku: string | null;
  43:   is_active: boolean;
  44:   minimum_order_quantity: number | null;
  45:   inventory:
  46:     | { quantity: number; reserved_quantity: number }
  47:     | { quantity: number; reserved_quantity: number }[]
  48:     | null;
  49:   product_images: CloneProductImage[] | null;
  50: };
  51:
  52: type Props = {
  53:   categories: Category[];
  54:   subcategories: Subcategory[];
  55:   cloneProduct?: CloneProduct | null;
  56: };
  57:
  58: export default function ProductForm({
  59:   categories,
  60:   subcategories,
  61:   cloneProduct = null,
  62: }: Props) {
  63:   const router = useRouter();
  64:   const supabase = createClient();
  65:
  66:   const cloneInventory = Array.isArray(cloneProduct?.inventory)
  67:     ? cloneProduct.inventory[0]
  68:     : cloneProduct?.inventory;
  69:
  70:   const [categoryId, setCategoryId] = useState(
  71:     cloneProduct?.category_id ?? "",
  72:   );
  73:   const [subcategoryId, setSubcategoryId] = useState(
  74:     cloneProduct?.subcategory_id ?? "",
  75:   );
  76:   const [name, setName] = useState(
  77:     cloneProduct ? `${cloneProduct.name} (Copy)` : "",
  78:   );
  79:   const [slug, setSlug] = useState(
  80:     cloneProduct ? `${cloneProduct.slug}-copy` : "",
  81:   );
  82:   const [shortDescription, setShortDescription] = useState(
  83:     cloneProduct?.short_description ?? "",
  84:   );
  85:   const [description, setDescription] = useState(
  86:     cloneProduct?.description ?? "",
  87:   );
  88:   const [price, setPrice] = useState(
  89:     cloneProduct ? String(cloneProduct.price) : "",
  90:   );
  91:   const [compareAtPrice, setCompareAtPrice] = useState(
  92:     cloneProduct?.compare_at_price != null
  93:       ? String(cloneProduct.compare_at_price)
  94:       : "",
  95:   );
  96:   const [sku, setSku] = useState(
  97:     cloneProduct?.sku ? `${cloneProduct.sku}-COPY` : "",
  98:   );
  99:   const [quantity, setQuantity] = useState(
 100:     cloneInventory ? String(cloneInventory.quantity) : "0",
 101:   );
 102:   const [minimumOrderQuantity, setMinimumOrderQuantity] = useState(
 103:     cloneProduct?.minimum_order_quantity != null
 104:       ? String(cloneProduct.minimum_order_quantity)
 105:       : "1",
 106:   );
 107:   const [isActive, setIsActive] = useState(
 108:     cloneProduct?.is_active ?? true,
 109:   );
 110:
 111:   const [images, setImages] = useState<File[]>([]);
 112:   const [cloneImagesLoading, setCloneImagesLoading] = useState(
 113:     Boolean(cloneProduct?.product_images?.length),
 114:   );
 115:
 116:   const [error, setError] = useState("");
 117:   const [saving, setSaving] = useState(false);
 118:
 119:   const filteredSubcategories = useMemo(
 120:     () =>
 121:       subcategories.filter(
 122:         (subcategory) =>
 123:           subcategory.category_id === categoryId &&
 124:           subcategory.is_active
 125:       ),
 126:     [subcategories, categoryId]
 127:   );
 128:
 129:   useEffect(() => {
 130:     const sourceImages = cloneProduct?.product_images ?? [];
 131:
 132:     if (!sourceImages?.length) {
 133:       return;
 134:     }
 135:
 136:     let cancelled = false;
 137:
 138:     async function loadCloneImages() {
 139:       setCloneImagesLoading(true);
 140:       setError("");
 141:
 142:       try {
 143:         const orderedImages = [...sourceImages]
 144:           .sort(
 145:             (a, b) =>
 146:               (a.display_order ?? Number.MAX_SAFE_INTEGER) -
 147:               (b.display_order ?? Number.MAX_SAFE_INTEGER),
 148:           )
 149:           .slice(0, 4);
 150:
 151:         const files = await Promise.all(
 152:           orderedImages.map(async (image, index) => {
 153:             const response = await fetch(image.image_url);
 154:
 155:             if (!response.ok) {
 156:               throw new Error(
 157:                 `Failed to load clone image ${index + 1}.`,
 158:               );
 159:             }
 160:
 161:             const blob = await response.blob();
 162:             const allowedTypes = [
 163:               "image/jpeg",
 164:               "image/png",
 165:               "image/webp",
 166:               "image/gif",
 167:             ];
 168:
 169:             if (!allowedTypes.includes(blob.type)) {
 170:               throw new Error(
 171:                 `Clone image ${index + 1} has an unsupported format.`,
 172:               );
 173:             }
 174:
 175:             if (blob.size > 25 * 1024 * 1024) {
 176:               throw new Error(
 177:                 `Clone image ${index + 1} exceeds the 25MB source-image limit.`,
 178:               );
 179:             }
 180:
 181:             const extension =
 182:               blob.type === "image/png"
 183:                 ? "png"
 184:                 : blob.type === "image/webp"
 185:                   ? "webp"
 186:                   : blob.type === "image/gif"
 187:                     ? "gif"
 188:                     : "jpg";
 189:
 190:             return new File(
 191:               [blob],
 192:               `clone-image-${index + 1}.${extension}`,
 193:               { type: blob.type },
 194:             );
 195:           }),
 196:         );
 197:
 198:         if (!cancelled) {
 199:           setImages(files);
 200:         }
 201:       } catch (cloneImageError) {
 202:         if (!cancelled) {
 203:           setImages([]);
 204:           setError(
 205:             cloneImageError instanceof Error
 206:               ? cloneImageError.message
 207:               : "Failed to load the source product images.",
 208:           );
 209:         }
 210:       } finally {
 211:         if (!cancelled) {
 212:           setCloneImagesLoading(false);
 213:         }
 214:       }
 215:     }
 216:
 217:     loadCloneImages();
 218:
 219:     return () => {
 220:       cancelled = true;
 221:     };
 222:   }, [cloneProduct]);
 223:
 224:   function makeSlug(value: string) {
 225:     return value
 226:       .toLowerCase()
 227:       .trim()
 228:       .replace(/[^a-z0-9]+/g, "-")
 229:       .replace(/^-+|-+$/g, "");
 230:   }
 231:
 232:   function handleNameChange(value: string) {
 233:     setName(value);
 234:
 235:     if (!slug) {
 236:       setSlug(makeSlug(value));
 237:     }
 238:   }
 239:
 240:   async function handleSubmit(event: FormEvent<HTMLFormElement>) {
 241:     event.preventDefault();
 242:
 243:     if (cloneProduct?.product_images?.length && cloneImagesLoading) {
 244:       setError("Clone images are still loading.");
 245:       return;
 246:     }
 247:
 248:     if (
 249:       cloneProduct?.product_images?.length &&
 250:       images.length === 0
 251:     ) {
 252:       setError("The source product images could not be loaded.");
 253:       return;
 254:     }
 255:
 256:     setError("");
 257:     setSaving(true);
 258:
 259:     const minimumOrderQuantityValue = Number(minimumOrderQuantity);
 260:
 261:     if (
 262:       !Number.isInteger(minimumOrderQuantityValue) ||
 263:       minimumOrderQuantityValue < 1
 264:     ) {
 265:       setError("MOQ must be a whole number of at least 1.");
 266:       setSaving(false);
 267:       return;
 268:     }
 269:
 270:     /*
 271:      * STEP 1
 272:      * Create the product and inventory.
 273:      *
 274:      * The RPC returns the newly created product UUID.
 275:      */
 276:     const { data: productId, error: productError } =
 277:       await supabase.rpc("create_product_with_inventory_with_short_description", {
 278:         p_category_id: categoryId || null,
 279:         p_subcategory_id: subcategoryId || null,
 280:         p_name: name.trim(),
 281:         p_slug: slug.trim(),
 282:         p_description: description.trim() || null,
 283:         p_short_description: shortDescription.trim() || null,
 284:         p_price: Number(price),
 285:         p_compare_at_price: compareAtPrice
 286:           ? Number(compareAtPrice)
 287:           : null,
 288:         p_sku: sku.trim(),
 289:         p_is_active: isActive,
 290:         p_quantity: Number(quantity),
 291:       });
 292:
 293:     if (productError) {
 294:       setError(productError.message);
 295:       setSaving(false);
 296:       return;
 297:     }
 298:
 299:     if (!productId) {
 300:       setError("Product could not be created.");
 301:       setSaving(false);
 302:       return;
 303:     }
 304:
 305:     const { error: minimumOrderQuantityError } = await supabase
 306:       .from("products")
 307:       .update({
 308:         minimum_order_quantity: minimumOrderQuantityValue,
 309:       })
 310:       .eq("id", productId);
 311:
 312:     if (minimumOrderQuantityError) {
 313:       setError(
 314:         `Product was created, but MOQ could not be saved: ${minimumOrderQuantityError.message}`
 315:       );
 316:       setSaving(false);
 317:       return;
 318:     }
 319:
 320:     /*
 321:      * STEP 2
 322:      * Upload product images.
 323:      */
 324:     const uploadedFiles: string[] = [];
 325:
 326:     try {
 327:       for (let index = 0; index < images.length; index++) {
 328:         const file = await prepareImageForUpload(images[index], "product");
 329:
 330:         const extension =
 331:           file.name.split(".").pop()?.toLowerCase() || "jpg";
 332:
 333:         const fileName = `${crypto.randomUUID()}.${extension}`;
 334:
 335:         const filePath = `products/${productId}/${fileName}`;
 336:
 337:         const { error: uploadError } = await supabase.storage
 338:           .from("product-images")
 339:           .upload(filePath, file, {
 340:             cacheControl: "3600",
 341:             upsert: false,
 342:             contentType: file.type,
 343:           });
 344:
 345:         if (uploadError) {
 346:           throw new Error(
 347:             `Failed to upload ${file.name}: ${uploadError.message}`
 348:           );
 349:         }
 350:
 351:         uploadedFiles.push(filePath);
 352:
 353:         /*
 354:          * STEP 3
 355:          * Generate the public URL for the uploaded image.
 356:          */
 357:         const {
 358:           data: { publicUrl },
 359:         } = supabase.storage
 360:           .from("product-images")
 361:           .getPublicUrl(filePath);
 362:
 363:         /*
 364:          * STEP 4
 365:          * Save image metadata in product_images.
 366:          */
 367:         const { error: imageRecordError } = await supabase
 368:           .from("product_images")
 369:           .insert({
 370:             product_id: productId,
 371:             image_url: publicUrl,
 372:             alt_text: name.trim(),
 373:             display_order: index,
 374:           });
 375:
 376:         if (imageRecordError) {
 377:           throw new Error(
 378:             `Failed to save image information: ${imageRecordError.message}`
 379:           );
 380:         }
 381:       }
 382:     } catch (imageError) {
 383:       /*
 384:        * STEP 5
 385:        * If an image operation fails, remove files that were
 386:        * already uploaded during this submission.
 387:        */
 388:       if (uploadedFiles.length > 0) {
 389:         await supabase.storage
 390:           .from("product-images")
 391:           .remove(uploadedFiles);
 392:       }
 393:
 394:       /*
 395:        * Remove image database records that may have been
 396:        * created before the failure.
 397:        */
 398:       await supabase
 399:         .from("product_images")
 400:         .delete()
 401:         .eq("product_id", productId);
 402:
 403:       setError(
 404:         imageError instanceof Error
 405:           ? imageError.message
 406:           : "Failed to upload product images."
 407:       );
 408:
 409:       setSaving(false);
 410:       return;
 411:     }
 412:
 413:     /*
 414:      * STEP 6
 415:      * Everything succeeded.
 416:      */
 417:     router.push("/admin/products");
 418:     router.refresh();
 419:   }
 420:
... TRUNCATED after 420 lines; file has 705 total lines.
```

### `components/products/ProductEditForm.tsx`
- Lines: 422 | Bytes: 12493
```
   1: "use client";
   2:
   3: import { FormEvent, useMemo, useState } from "react";
   4: import { useRouter } from "next/navigation";
   5: import { createClient } from "@/lib/supabase/client";
   6: import ProductImageManager, {
   7:   ProductImage,
   8: } from "@/components/products/ProductImageManager";
   9: import ProductRemovalAction from "@/components/products/ProductRemovalAction";
  10:
  11: type Category = {
  12:   id: string;
  13:   name: string;
  14:   slug: string;
  15:   is_active: boolean;
  16: };
  17:
  18: type Subcategory = {
  19:   id: string;
  20:   category_id: string;
  21:   name: string;
  22:   slug: string;
  23:   is_active: boolean;
  24:   display_order: number;
  25: };
  26:
  27: type Product = {
  28:   id: string;
  29:   category_id: string | null;
  30:   subcategory_id: string | null;
  31:   name: string;
  32:   slug: string;
  33:   description: string | null;
  34:   price: number | string;
  35:   compare_at_price: number | string | null;
  36:   sku: string | null;
  37:   short_description: string | null;
  38:   is_active: boolean;
  39:   quantity: number;
  40:   reservedQuantity: number;
  41:   minimum_order_quantity: number;
  42:   images: ProductImage[];
  43: };
  44:
  45: type Props = {
  46:   product: Product;
  47:   categories: Category[];
  48:   subcategories: Subcategory[];
  49: };
  50:
  51: export default function ProductEditForm({
  52:   product,
  53:   categories,
  54:   subcategories,
  55: }: Props) {
  56:   const router = useRouter();
  57:   const supabase = createClient();
  58:
  59:   const [categoryId, setCategoryId] = useState(
  60:     product.category_id ?? ""
  61:   );
  62:   const [subcategoryId, setSubcategoryId] = useState(
  63:     product.subcategory_id ?? ""
  64:   );
  65:   const [name, setName] = useState(product.name);
  66:   const [slug, setSlug] = useState(product.slug);
  67:   const [shortDescription, setShortDescription] = useState(
  68:     product.short_description ?? ""
  69:   );
  70:   const [description, setDescription] = useState(
  71:     product.description ?? ""
  72:   );
  73:   const [price, setPrice] = useState(String(product.price));
  74:   const [compareAtPrice, setCompareAtPrice] = useState(
  75:     product.compare_at_price == null
  76:       ? ""
  77:       : String(product.compare_at_price)
  78:   );
  79:   const [sku, setSku] = useState(product.sku ?? "");
  80:   const [quantity, setQuantity] = useState(
  81:     String(product.quantity)
  82:   );
  83:   const [minimumOrderQuantity, setMinimumOrderQuantity] = useState(
  84:     String(product.minimum_order_quantity ?? 1)
  85:   );
  86:   const [error, setError] = useState("");
  87:   const [success, setSuccess] = useState("");
  88:   const [saving, setSaving] = useState(false);
  89:
  90:   const filteredSubcategories = useMemo(
  91:     () =>
  92:       subcategories.filter(
  93:         (subcategory) =>
  94:           subcategory.category_id === categoryId &&
  95:           subcategory.is_active
  96:       ),
  97:     [subcategories, categoryId]
  98:   );
  99:
 100:   async function handleSubmit(event: FormEvent<HTMLFormElement>) {
 101:     event.preventDefault();
 102:
 103:     setError("");
 104:     setSuccess("");
 105:     setSaving(true);
 106:
 107:     const { error: productError } = await supabase
 108:       .from("products")
 109:       .update({
 110:         category_id: categoryId || null,
 111:         subcategory_id: subcategoryId || null,
 112:         name: name.trim(),
 113:         slug: slug.trim(),
 114:         short_description: shortDescription.trim() || null,
 115:         description: description.trim() || null,
 116:         price: Number(price),
 117:         compare_at_price: compareAtPrice
 118:           ? Number(compareAtPrice)
 119:           : null,
 120:         sku: sku.trim() || null,
 121:         minimum_order_quantity: Math.max(
 122:           1,
 123:           Math.floor(Number(minimumOrderQuantity))
 124:         ),
 125:       })
 126:       .eq("id", product.id);
 127:
 128:     if (productError) {
 129:       setError(productError.message);
 130:       setSaving(false);
 131:       return;
 132:     }
 133:
 134:     const { error: inventoryError } = await supabase
 135:       .from("inventory")
 136:       .update({
 137:         quantity: Number(quantity),
 138:       })
 139:       .eq("product_id", product.id);
 140:
 141:     if (inventoryError) {
 142:       setError(inventoryError.message);
 143:       setSaving(false);
 144:       return;
 145:     }
 146:
 147:     setSaving(false);
 148:     setSuccess("Product changes saved successfully.");
 149:     router.refresh();
 150:   }
 151:
 152:   const available = Math.max(
 153:     Number(quantity) - product.reservedQuantity,
 154:     0
 155:   );
 156:
 157:   return (
 158:     <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
 159:       <section className="rounded-lg border bg-white p-6">
 160:         <h3 className="mb-5 font-semibold">Product Information</h3>
 161:
 162:         <div className="grid gap-5 md:grid-cols-2">
 163:           <div className="md:col-span-2">
 164:             <label className="mb-1 block text-sm font-medium">
 165:               Product name
 166:             </label>
 167:             <input
 168:               required
 169:               value={name}
 170:               onChange={(e) => setName(e.target.value)}
 171:               className="w-full rounded-md border px-3 py-2"
 172:             />
 173:           </div>
 174:
 175:           <div>
 176:             <label className="mb-1 block text-sm font-medium">
 177:               Slug
 178:             </label>
 179:             <input
 180:               required
 181:               value={slug}
 182:               onChange={(e) => setSlug(e.target.value)}
 183:               className="w-full rounded-md border px-3 py-2"
 184:             />
 185:           </div>
 186:
 187:           <div>
 188:             <label className="mb-1 block text-sm font-medium">
 189:               SKU
 190:             </label>
 191:             <input
 192:               value={sku}
 193:               onChange={(e) => setSku(e.target.value)}
 194:               className="w-full rounded-md border px-3 py-2"
 195:             />
 196:           </div>
 197:
 198:           <div className="md:col-span-2">
 199:             <label className="mb-1 block text-sm font-medium">
 200:               Short description
 201:             </label>
 202:             <textarea
 203:               rows={3}
 204:               value={shortDescription}
 205:               onChange={(e) => setShortDescription(e.target.value)}
 206:               className="w-full rounded-md border px-3 py-2"
 207:               placeholder="A concise customer-facing summary shown near the product title."
 208:             />
 209:             <p className="mt-1 text-xs text-gray-500">
 210:               Recommended: 120â€“180 characters.
 211:             </p>
 212:           </div>
 213:
 214:           <div className="md:col-span-2">
 215:             <label className="mb-1 block text-sm font-medium">
 216:               Description
 217:             </label>
 218:             <textarea
 219:               rows={5}
 220:               value={description}
 221:               onChange={(e) => setDescription(e.target.value)}
 222:               className="w-full rounded-md border px-3 py-2"
 223:             />
 224:           </div>
 225:         </div>
 226:       </section>
 227:
 228:       <section className="rounded-lg border bg-white p-6">
 229:         <h3 className="mb-5 font-semibold">Pricing</h3>
 230:
 231:         <div className="grid gap-5 md:grid-cols-2">
 232:           <div>
 233:             <label className="mb-1 block text-sm font-medium">
 234:               Price (â‚¹)
 235:             </label>
 236:             <input
 237:               required
 238:               min="0"
 239:               step="0.01"
 240:               type="number"
 241:               value={price}
 242:               onChange={(e) => setPrice(e.target.value)}
 243:               className="w-full rounded-md border px-3 py-2"
 244:             />
 245:           </div>
 246:
 247:           <div>
 248:             <label className="mb-1 block text-sm font-medium">
 249:               Compare-at price (â‚¹)
 250:             </label>
 251:             <input
 252:               min="0"
 253:               step="0.01"
 254:               type="number"
 255:               value={compareAtPrice}
 256:               onChange={(e) => setCompareAtPrice(e.target.value)}
 257:               className="w-full rounded-md border px-3 py-2"
 258:             />
 259:           </div>
 260:         </div>
 261:       </section>
 262:
 263:       <section className="rounded-lg border bg-white p-6">
 264:         <h3 className="mb-5 font-semibold">Category</h3>
 265:
 266:         <div className="grid gap-5 md:grid-cols-2">
 267:           <div>
 268:             <label className="mb-1 block text-sm font-medium">
 269:               Category
 270:             </label>
 271:
 272:             <select
 273:               value={categoryId}
 274:               onChange={(e) => {
 275:                 setCategoryId(e.target.value);
 276:                 setSubcategoryId("");
 277:               }}
 278:               className="w-full rounded-md border px-3 py-2"
 279:             >
 280:               <option value="">Select category</option>
 281:
 282:               {categories
 283:                 .filter((category) => category.is_active)
 284:                 .map((category) => (
 285:                   <option key={category.id} value={category.id}>
 286:                     {category.name}
 287:                   </option>
 288:                 ))}
 289:             </select>
 290:           </div>
 291:
 292:           <div>
 293:             <label className="mb-1 block text-sm font-medium">
 294:               Subcategory
 295:             </label>
 296:
 297:             <select
 298:               value={subcategoryId}
 299:               onChange={(e) => setSubcategoryId(e.target.value)}
 300:               disabled={!categoryId}
 301:               className="w-full rounded-md border px-3 py-2 disabled:bg-gray-100"
 302:             >
 303:               <option value="">Select subcategory</option>
 304:
 305:               {filteredSubcategories.map((subcategory) => (
 306:                 <option key={subcategory.id} value={subcategory.id}>
 307:                   {subcategory.name}
 308:                 </option>
 309:               ))}
 310:             </select>
 311:           </div>
 312:         </div>
 313:       </section>
 314:
 315:       <ProductImageManager
 316:         productId={product.id}
 317:         productName={product.name}
 318:         images={product.images}
 319:         disabled={saving}
 320:       />
 321:
 322:       <section className="rounded-lg border bg-white p-6">
 323:         <h3 className="mb-5 font-semibold">Inventory</h3>
 324:
 325:         <div className="grid gap-5 md:grid-cols-2">
 326:           <div>
 327:             <label className="mb-1 block text-sm font-medium">
 328:               Quantity
 329:             </label>
 330:
 331:             <input
 332:               required
 333:               min={product.reservedQuantity}
 334:               step="1"
 335:               type="number"
 336:               value={quantity}
 337:               onChange={(e) => setQuantity(e.target.value)}
 338:               className="w-full rounded-md border px-3 py-2"
 339:             />
 340:           </div>
 341:
 342:           <div>
 343:             <label className="mb-1 block text-sm font-medium">
 344:               Minimum Order Quantity (MOQ)
 345:             </label>
 346:             <input
 347:               required
 348:               min="1"
 349:               step="1"
 350:               type="number"
 351:               value={minimumOrderQuantity}
 352:               onChange={(e) => setMinimumOrderQuantity(e.target.value)}
 353:               className="w-full rounded-md border px-3 py-2"
 354:               placeholder="e.g. 10"
 355:             />
 356:             <p className="mt-1 text-xs text-gray-500">
 357:               Customers cannot order less than this quantity.
 358:             </p>
 359:           </div>
 360:
 361:           <div>
 362:             <label className="mb-1 block text-sm font-medium">
 363:               Reserved
 364:             </label>
 365:
 366:             <div className="rounded-md border bg-gray-50 px-3 py-2">
 367:               {product.reservedQuantity}
 368:             </div>
 369:
 370:             <p className="mt-1 text-xs text-gray-500">
 371:               Reserved stock is controlled by orders.
 372:             </p>
 373:           </div>
 374:         </div>
 375:
 376:         <div className="mt-4 text-sm">
 377:           Available stock:{" "}
 378:           <span className="font-semibold">{available}</span>
 379:         </div>
 380:       </section>
 381:
 382:       <ProductRemovalAction
 383:         productId={product.id}
 384:         productName={product.name}
 385:         reservedQuantity={product.reservedQuantity}
 386:         images={product.images}
 387:       />
 388:
 389:       {error && (
 390:         <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
 391:           {error}
 392:         </div>
 393:       )}
 394:
 395:       {success && (
 396:         <div className="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-700">
 397:           {success}
 398:         </div>
 399:       )}
 400:
 401:       <div className="flex justify-end gap-3">
 402:         <button
 403:           type="button"
 404:           onClick={() => router.push("/admin/products")}
 405:           className="rounded-md border px-5 py-2 text-sm"
 406:         >
 407:           Cancel
 408:         </button>
 409:
 410:         <button
 411:           type="submit"
 412:           disabled={saving}
 413:           className={`rounded-md px-5 py-2 text-sm font-medium text-white disabled:opacity-50 ${
 414:             success ? "bg-green-600" : "bg-black"
 415:           }`}
 416:         >
 417:           {success ? "Saved" : saving ? "Saving..." : "Save Changes"}
 418:         </button>
 419:       </div>
 420:     </form>
... TRUNCATED after 420 lines; file has 422 total lines.
```

### `components/products/ProductImageManager.tsx`
- Lines: 587 | Bytes: 15557
```
   1: "use client";
   2:
   3: import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";
   4:
   5: import { ChangeEvent, useMemo, useState } from "react";
   6: import { createClient } from "@/lib/supabase/client";
   7:
   8: export type ProductImage = {
   9:   id: string;
  10:   image_url: string;
  11:   alt_text: string | null;
  12:   display_order: number;
  13:   created_at: string;
  14: };
  15:
  16: type Props = {
  17:   productId: string;
  18:   productName: string;
  19:   images: ProductImage[];
  20:   disabled?: boolean;
  21: };
  22:
  23: const MAX_IMAGES = 4;
  24: const MAX_FILE_SIZE = 5 * 1024 * 1024;
  25:
  26: const ALLOWED_TYPES = [
  27:   "image/jpeg",
  28:   "image/png",
  29:   "image/webp",
  30:   "image/gif",
  31: ];
  32:
  33: function getExtension(file: File) {
  34:   const extension = file.name.split(".").pop()?.toLowerCase();
  35:
  36:   if (extension === "jpeg") return "jpg";
  37:   if (["jpg", "png", "webp", "gif"].includes(extension ?? "")) {
  38:     return extension;
  39:   }
  40:
  41:   if (file.type === "image/png") return "png";
  42:   if (file.type === "image/webp") return "webp";
  43:   if (file.type === "image/gif") return "gif";
  44:
  45:   return "jpg";
  46: }
  47:
  48: function getStoragePath(imageUrl: string | null) {
  49:   if (!imageUrl) return null;
  50:
  51:   const marker =
  52:     "/storage/v1/object/public/product-images/";
  53:
  54:   const index = imageUrl.indexOf(marker);
  55:
  56:   if (index === -1) return null;
  57:
  58:   return decodeURIComponent(
  59:     imageUrl.slice(index + marker.length)
  60:   );
  61: }
  62:
  63: function sortImages(images: ProductImage[]) {
  64:   return [...images].sort(
  65:     (a, b) => a.display_order - b.display_order
  66:   );
  67: }
  68:
  69: export default function ProductImageManager({
  70:   productId,
  71:   productName,
  72:   images: initialImages,
  73:   disabled = false,
  74: }: Props) {
  75:   const supabase = createClient();
  76:
  77:   const [images, setImages] = useState(() =>
  78:     sortImages(initialImages)
  79:   );
  80:   const [busyImageId, setBusyImageId] = useState<string | null>(
  81:     null
  82:   );
  83:   const [uploading, setUploading] = useState(false);
  84:   const [error, setError] = useState("");
  85:   const [success, setSuccess] = useState("");
  86:
  87:   const availableSlots = Math.max(
  88:     MAX_IMAGES - images.length,
  89:     0
  90:   );
  91:
  92:   const orderedImages = useMemo(
  93:     () => sortImages(images),
  94:     [images]
  95:   );
  96:
  97:   function clearMessages() {
  98:     setError("");
  99:     setSuccess("");
 100:   }
 101:
 102:   function validateFile(file: File) {
 103:     if (!ALLOWED_TYPES.includes(file.type)) {
 104:       throw new Error(
 105:         `${file.name}: only JPG, PNG, WebP, and GIF images are supported.`
 106:       );
 107:     }
 108:
 109:     if (file.size > MAX_FILE_SIZE) {
 110:       throw new Error(
 111:         `${file.name} is larger than 5MB.`
 112:       );
 113:     }
 114:   }
 115:
 116:   async function uploadFile(file: File) {
 117:     file = await prepareImageForUpload(file, "product");
 118:     validateFile(file);
 119:
 120:     const extension = getExtension(file);
 121:     const filePath =
 122:       `products/${productId}/${crypto.randomUUID()}.${extension}`;
 123:
 124:     const { error: uploadError } = await supabase.storage
 125:       .from("product-images")
 126:       .upload(filePath, file, {
 127:         cacheControl: "3600",
 128:         upsert: false,
 129:         contentType: file.type,
 130:       });
 131:
 132:     if (uploadError) {
 133:       throw new Error(
 134:         `Failed to upload ${file.name}: ${uploadError.message}`
 135:       );
 136:     }
 137:
 138:     const {
 139:       data: { publicUrl },
 140:     } = supabase.storage
 141:       .from("product-images")
 142:       .getPublicUrl(filePath);
 143:
 144:     return {
 145:       filePath,
 146:       publicUrl,
 147:     };
 148:   }
 149:
 150:   async function handleAddImages(
 151:     event: ChangeEvent<HTMLInputElement>
 152:   ) {
 153:     const selectedFiles = Array.from(
 154:       event.target.files ?? []
 155:     );
 156:
 157:     event.target.value = "";
 158:
 159:     if (!selectedFiles.length) return;
 160:
 161:     clearMessages();
 162:
 163:     if (availableSlots <= 0) {
 164:       setError(
 165:         `A product can have a maximum of ${MAX_IMAGES} images.`
 166:       );
 167:       return;
 168:     }
 169:
 170:     const filesToUpload = selectedFiles.slice(0, availableSlots);
 171:
 172:     if (selectedFiles.length > availableSlots) {
 173:       setError(
 174:         `Only ${availableSlots} image${
 175:           availableSlots === 1 ? "" : "s"
 176:         } can be added. Maximum is ${MAX_IMAGES}.`
 177:       );
 178:     }
 179:
 180:     setUploading(true);
 181:
 182:     const uploadedPaths: string[] = [];
 183:     const createdImages: ProductImage[] = [];
 184:
 185:     try {
 186:       let nextOrder =
 187:         orderedImages.length > 0
 188:           ? Math.max(
 189:               ...orderedImages.map(
 190:                 (image) => image.display_order
 191:               )
 192:             ) + 1
 193:           : 0;
 194:
 195:       for (const file of filesToUpload) {
 196:         const { filePath, publicUrl } =
 197:           await uploadFile(file);
 198:
 199:         uploadedPaths.push(filePath);
 200:
 201:         const { data, error: imageRecordError } =
 202:           await supabase
 203:             .from("product_images")
 204:             .insert({
 205:               product_id: productId,
 206:               image_url: publicUrl,
 207:               alt_text: productName,
 208:               display_order: nextOrder,
 209:             })
 210:             .select(
 211:               "id, image_url, alt_text, display_order, created_at"
 212:             )
 213:             .single();
 214:
 215:         if (imageRecordError || !data) {
 216:           throw new Error(
 217:             imageRecordError?.message ||
 218:               "Failed to save image information."
 219:           );
 220:         }
 221:
 222:         createdImages.push(data as ProductImage);
 223:         nextOrder += 1;
 224:       }
 225:
 226:       setImages((current) =>
 227:         sortImages([...current, ...createdImages])
 228:       );
 229:
 230:       if (!error) {
 231:         setSuccess(
 232:           `${createdImages.length} image${
 233:             createdImages.length === 1 ? "" : "s"
 234:           } added successfully.`
 235:         );
 236:       }
 237:     } catch (uploadError) {
 238:       if (uploadedPaths.length > 0) {
 239:         await supabase.storage
 240:           .from("product-images")
 241:           .remove(uploadedPaths);
 242:       }
 243:
 244:       if (createdImages.length > 0) {
 245:         await supabase
 246:           .from("product_images")
 247:           .delete()
 248:           .in(
 249:             "id",
 250:             createdImages.map((image) => image.id)
 251:           );
 252:       }
 253:
 254:       setError(
 255:         uploadError instanceof Error
 256:           ? uploadError.message
 257:           : "Failed to add product images."
 258:       );
 259:     } finally {
 260:       setUploading(false);
 261:     }
 262:   }
 263:
 264:   async function handleReplace(
 265:     image: ProductImage,
 266:     event: ChangeEvent<HTMLInputElement>
 267:   ) {
 268:     const file = event.target.files?.[0];
 269:
 270:     event.target.value = "";
 271:
 272:     if (!file) return;
 273:
 274:     clearMessages();
 275:     setBusyImageId(image.id);
 276:
 277:     let newFilePath: string | null = null;
 278:
 279:     try {
 280:       const { filePath, publicUrl } =
 281:         await uploadFile(file);
 282:
 283:       newFilePath = filePath;
 284:
 285:       const { data, error: updateError } =
 286:         await supabase
 287:           .from("product_images")
 288:           .update({
 289:             image_url: publicUrl,
 290:             alt_text: productName,
 291:           })
 292:           .eq("id", image.id)
 293:           .select(
 294:             "id, image_url, alt_text, display_order, created_at"
 295:           )
 296:           .single();
 297:
 298:       if (updateError || !data) {
 299:         throw new Error(
 300:           updateError?.message ||
 301:             "Failed to update image information."
 302:         );
 303:       }
 304:
 305:       const oldStoragePath = getStoragePath(
 306:         image.image_url
 307:       );
 308:
 309:       if (oldStoragePath && oldStoragePath !== newFilePath) {
 310:         const { error: storageError } =
 311:           await supabase.storage
 312:             .from("product-images")
 313:             .remove([oldStoragePath]);
 314:
 315:         if (storageError) {
 316:           setImages((current) =>
 317:             current.map((item) =>
 318:               item.id === image.id
 319:                 ? (data as ProductImage)
 320:                 : item
 321:             )
 322:           );
 323:
 324:           setError(
 325:             `Image replaced, but the old file could not be removed: ${storageError.message}`
 326:           );
 327:           return;
 328:         }
 329:       }
 330:
 331:       setImages((current) =>
 332:         current.map((item) =>
 333:           item.id === image.id
 334:             ? (data as ProductImage)
 335:             : item
 336:         )
 337:       );
 338:
 339:       setSuccess("Product image replaced successfully.");
 340:     } catch (replaceError) {
 341:       if (newFilePath) {
 342:         await supabase.storage
 343:           .from("product-images")
 344:           .remove([newFilePath]);
 345:       }
 346:
 347:       setError(
 348:         replaceError instanceof Error
 349:           ? replaceError.message
 350:           : "Failed to replace product image."
 351:       );
 352:     } finally {
 353:       setBusyImageId(null);
 354:     }
 355:   }
 356:
 357:   async function handleDelete(image: ProductImage) {
 358:     const confirmed = window.confirm(
 359:       `Delete this image from ${productName}? This cannot be undone.`
 360:     );
 361:
 362:     if (!confirmed) return;
 363:
 364:     clearMessages();
 365:     setBusyImageId(image.id);
 366:
 367:     try {
 368:       const { error: deleteError } = await supabase
 369:         .from("product_images")
 370:         .delete()
 371:         .eq("id", image.id);
 372:
 373:       if (deleteError) {
 374:         throw new Error(deleteError.message);
 375:       }
 376:
 377:       const storagePath = getStoragePath(image.image_url);
 378:
 379:       if (storagePath) {
 380:         const { error: storageError } =
 381:           await supabase.storage
 382:             .from("product-images")
 383:             .remove([storagePath]);
 384:
 385:         if (storageError) {
 386:           setImages((current) =>
 387:             current.filter((item) => item.id !== image.id)
 388:           );
 389:           setError(
 390:             `Image record deleted, but the Storage file could not be removed: ${storageError.message}`
 391:           );
 392:         } else {
 393:           setSuccess("Product image deleted successfully.");
 394:         }
 395:       } else {
 396:         setSuccess("Product image deleted successfully.");
 397:       }
 398:
 399:       const remaining = orderedImages.filter(
 400:         (item) => item.id !== image.id
 401:       );
 402:
 403:       const reindexed = remaining.map(
 404:         (item, index) => ({
 405:           ...item,
 406:           display_order: index,
 407:         })
 408:       );
 409:
 410:       const orderChanges = reindexed.filter((item, index) => {
 411:         const original = remaining[index];
 412:         return (
 413:           original.display_order !==
 414:           item.display_order
 415:         );
 416:       });
 417:
 418:       if (orderChanges.length > 0) {
 419:         for (const item of orderChanges) {
 420:           const { error: orderError } =
... TRUNCATED after 420 lines; file has 587 total lines.
```

### `components/products/ProductImageUploader.tsx`
- Lines: 161 | Bytes: 4546
```
   1: "use client";
   2:
   3: import { ChangeEvent, useEffect, useState } from "react";
   4:
   5: type Props = {
   6:   value: File[];
   7:   onChange: (files: File[]) => void;
   8:   disabled?: boolean;
   9: };
  10:
  11: const MAX_IMAGES = 4;
  12: const MAX_FILE_SIZE = 25 * 1024 * 1024;
  13:
  14: const ALLOWED_TYPES = [
  15:   "image/jpeg",
  16:   "image/png",
  17:   "image/webp",
  18:   "image/gif",
  19: ];
  20:
  21: export default function ProductImageUploader({
  22:   value,
  23:   onChange,
  24:   disabled = false,
  25: }: Props) {
  26:   const [previews, setPreviews] = useState<string[]>([]);
  27:
  28:   useEffect(() => {
  29:     const urls = value.map((file) => URL.createObjectURL(file));
  30:
  31:     setPreviews(urls);
  32:
  33:     return () => {
  34:       urls.forEach((url) => URL.revokeObjectURL(url));
  35:     };
  36:   }, [value]);
  37:
  38:   function handleFiles(event: ChangeEvent<HTMLInputElement>) {
  39:     const selectedFiles = Array.from(event.target.files ?? []);
  40:
  41:     if (!selectedFiles.length) {
  42:       return;
  43:     }
  44:
  45:     const validFiles: File[] = [];
  46:
  47:     for (const file of selectedFiles) {
  48:       if (!ALLOWED_TYPES.includes(file.type)) {
  49:         alert(
  50:           `${file.name} is not supported. Use JPG, PNG, WebP, or GIF.`
  51:         );
  52:         continue;
  53:       }
  54:
  55:       if (file.size > MAX_FILE_SIZE) {
  56:         alert(`${file.name} is larger than 25MB.`);
  57:         continue;
  58:       }
  59:
  60:       validFiles.push(file);
  61:     }
  62:
  63:     const remainingSlots = MAX_IMAGES - value.length;
  64:
  65:     if (remainingSlots <= 0) {
  66:       alert(`You can upload a maximum of ${MAX_IMAGES} images.`);
  67:       return;
  68:     }
  69:
  70:     const filesToAdd = validFiles.slice(0, remainingSlots);
  71:
  72:     if (validFiles.length > remainingSlots) {
  73:       alert(`You can upload a maximum of ${MAX_IMAGES} images.`);
  74:     }
  75:
  76:     if (filesToAdd.length > 0) {
  77:       onChange([...value, ...filesToAdd]);
  78:     }
  79:
  80:     event.target.value = "";
  81:   }
  82:
  83:   function removeImage(index: number) {
  84:     onChange(value.filter((_, fileIndex) => fileIndex !== index));
  85:   }
  86:
  87:   return (
  88:     <section className="rounded-lg border bg-white p-6">
  89:       <div className="mb-5">
  90:         <h3 className="font-semibold">Product Images</h3>
  91:
  92:         <p className="mt-1 text-sm text-gray-500">
  93:           Upload up to 4 images. JPG, PNG, WebP, or GIF. Maximum 25MB per source image; optimized uploads must be 5MB or less.
  94:         </p>
  95:       </div>
  96:
  97:       <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
  98:         {previews.map((preview, index) => (
  99:           <div
 100:             key={`${preview}-${index}`}
 101:             className="relative overflow-hidden rounded-md border bg-gray-50"
 102:           >
 103:             <img
 104:               src={preview}
 105:               alt={`Product image ${index + 1}`}
 106:               className="aspect-square w-full object-cover"
 107:             />
 108:
 109:             {index === 0 && (
 110:               <span className="absolute left-2 top-2 rounded bg-black px-2 py-1 text-xs font-medium text-white">
 111:                 Primary
 112:               </span>
 113:             )}
 114:
 115:             {value[index]?.type === "image/gif" && (
 116:               <span className="absolute bottom-2 left-2 rounded bg-white px-2 py-1 text-xs font-medium text-gray-700 shadow">
 117:                 GIF
 118:               </span>
 119:             )}
 120:
 121:             <button
 122:               type="button"
 123:               disabled={disabled}
 124:               onClick={() => removeImage(index)}
 125:               className="absolute right-2 top-2 rounded bg-white px-2 py-1 text-xs font-medium text-red-600 shadow disabled:opacity-50"
 126:             >
 127:               Remove
 128:             </button>
 129:           </div>
 130:         ))}
 131:
 132:         {value.length < MAX_IMAGES && (
 133:           <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-gray-300 bg-gray-50 text-center hover:bg-gray-100">
 134:             <span className="text-2xl">+</span>
 135:
 136:             <span className="mt-2 text-sm font-medium">
 137:               Add Images
 138:             </span>
 139:
 140:             <span className="mt-1 px-3 text-xs text-gray-500">
 141:               JPG Â· PNG Â· WebP Â· GIF
 142:             </span>
 143:
 144:             <input
 145:               type="file"
 146:               accept="image/jpeg,image/png,image/webp,image/gif"
 147:               multiple
 148:               disabled={disabled}
 149:               onChange={handleFiles}
 150:               className="hidden"
 151:             />
 152:           </label>
 153:         )}
 154:       </div>
 155:
 156:       <p className="mt-4 text-xs text-gray-500">
 157:         The first image will be used as the primary product image.
 158:       </p>
 159:     </section>
 160:   );
 161: }
```

### `components/products/ProductSearchInput.tsx`
- Lines: 231 | Bytes: 6931
```
   1: "use client";
   2:
   3: import { useEffect, useRef, useState } from "react";
   4: import type { KeyboardEvent } from "react";
   5:
   6: type ProductSuggestion = {
   7:   id: string;
   8:   name: string;
   9:   sku: string | null;
  10: };
  11:
  12: type SuggestionsResponse = {
  13:   products?: ProductSuggestion[];
  14: };
  15:
  16: export default function ProductSearchInput({
  17:   defaultValue,
  18: }: {
  19:   defaultValue: string;
  20: }) {
  21:   const [query, setQuery] = useState(defaultValue);
  22:   const [suggestions, setSuggestions] = useState<ProductSuggestion[]>([]);
  23:   const [shouldSuggest, setShouldSuggest] = useState(false);
  24:   const [isOpen, setIsOpen] = useState(false);
  25:   const [isLoading, setIsLoading] = useState(false);
  26:   const [requestFailed, setRequestFailed] = useState(false);
  27:   const [activeIndex, setActiveIndex] = useState(-1);
  28:   const inputRef = useRef<HTMLInputElement>(null);
  29:   const listId = "admin-product-search-suggestions";
  30:
  31:   useEffect(() => {
  32:     const term = query.trim();
  33:
  34:     if (!shouldSuggest || term.length < 2) {
  35:       return;
  36:     }
  37:
  38:     const controller = new AbortController();
  39:
  40:     const timeoutId = window.setTimeout(() => {
  41:       void (async () => {
  42:         setIsLoading(true);
  43:         setRequestFailed(false);
  44:
  45:         try {
  46:           const response = await fetch(
  47:             `/api/admin/products/suggestions?q=${encodeURIComponent(term)}`,
  48:             {
  49:               signal: controller.signal,
  50:               cache: "no-store",
  51:             }
  52:           );
  53:
  54:           if (!response.ok) {
  55:             throw new Error("Product suggestions request failed.");
  56:           }
  57:
  58:           const payload =
  59:             (await response.json()) as SuggestionsResponse;
  60:           const results = Array.isArray(payload.products)
  61:             ? payload.products
  62:             : [];
  63:
  64:           setSuggestions(results);
  65:           setIsOpen(true);
  66:           setActiveIndex(-1);
  67:         } catch {
  68:           if (!controller.signal.aborted) {
  69:             setSuggestions([]);
  70:             setIsOpen(true);
  71:             setRequestFailed(true);
  72:           }
  73:         } finally {
  74:           if (!controller.signal.aborted) {
  75:             setIsLoading(false);
  76:           }
  77:         }
  78:       })();
  79:     }, 250);
  80:
  81:     return () => {
  82:       window.clearTimeout(timeoutId);
  83:       controller.abort();
  84:     };
  85:   }, [query, shouldSuggest]);
  86:
  87:   function chooseProduct(product: ProductSuggestion) {
  88:     const input = inputRef.current;
  89:     const nextQuery = product.name;
  90:
  91:     if (input) {
  92:       input.value = nextQuery;
  93:     }
  94:
  95:     setQuery(nextQuery);
  96:     setIsOpen(false);
  97:     setShouldSuggest(false);
  98:     setSuggestions([]);
  99:     setActiveIndex(-1);
 100:
 101:     // Submit the existing GET form so its category filters are preserved.
 102:     // The form action includes #product-list to keep the results in view.
 103:     input?.form?.requestSubmit();
 104:   }
 105:
 106:   function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
 107:     if (event.key === "Escape") {
 108:       setIsOpen(false);
 109:       setShouldSuggest(false);
 110:       return;
 111:     }
 112:
 113:     if (event.key === "ArrowDown" && suggestions.length > 0) {
 114:       event.preventDefault();
 115:       setIsOpen(true);
 116:       setActiveIndex((index) => (index + 1) % suggestions.length);
 117:       return;
 118:     }
 119:
 120:     if (event.key === "ArrowUp" && suggestions.length > 0) {
 121:       event.preventDefault();
 122:       setIsOpen(true);
 123:       setActiveIndex((index) =>
 124:         index <= 0 ? suggestions.length - 1 : index - 1
 125:       );
 126:       return;
 127:     }
 128:
 129:     if (
 130:       event.key === "Enter" &&
 131:       isOpen &&
 132:       activeIndex >= 0 &&
 133:       suggestions[activeIndex]
 134:     ) {
 135:       event.preventDefault();
 136:       chooseProduct(suggestions[activeIndex]);
 137:     }
 138:   }
 139:
 140:   return (
 141:     <div className="relative">
 142:       <input
 143:         ref={inputRef}
 144:         id="admin-product-search"
 145:         name="search"
 146:         type="search"
 147:         value={query}
 148:         onChange={(event) => {
 149:           const value = event.target.value;
 150:           setQuery(value);
 151:           setShouldSuggest(true);
 152:           setIsOpen(value.trim().length >= 2);
 153:           setIsLoading(value.trim().length >= 2);
 154:           if (value.trim().length < 2) {
 155:             setSuggestions([]);
 156:           }
 157:           setRequestFailed(false);
 158:           setActiveIndex(-1);
 159:         }}
 160:         onFocus={() => {
 161:           if (query.trim().length >= 2) {
 162:             setShouldSuggest(true);
 163:             setIsOpen(true);
 164:             setIsLoading(true);
 165:           }
 166:         }}
 167:         onBlur={() => setIsOpen(false)}
 168:         onKeyDown={handleKeyDown}
 169:         autoComplete="off"
 170:         role="combobox"
 171:         aria-autocomplete="list"
 172:         aria-expanded={isOpen && query.trim().length >= 2}
 173:         aria-controls={listId}
 174:         aria-activedescendant={
 175:           activeIndex >= 0 && suggestions[activeIndex]
 176:             ? `admin-product-suggestion-${suggestions[activeIndex].id}`
 177:             : undefined
 178:         }
 179:         placeholder="Search by product name or SKU"
 180:         className="w-full rounded-md border px-3 py-2 text-sm"
 181:       />
 182:
 183:       {isOpen && query.trim().length >= 2 && (
 184:         <div
 185:           id={listId}
 186:           role="listbox"
 187:           className="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-md border border-gray-200 bg-white py-1 shadow-lg"
 188:         >
 189:           {isLoading ? (
 190:             <p className="px-3 py-2 text-sm text-gray-500">
 191:               Searching productsâ€¦
 192:             </p>
 193:           ) : requestFailed ? (
 194:             <p className="px-3 py-2 text-sm text-red-600">
 195:               Could not load suggestions. You can still use Filter.
 196:             </p>
 197:           ) : suggestions.length === 0 ? (
 198:             <p className="px-3 py-2 text-sm text-gray-500">
 199:               No matching products found.
 200:             </p>
 201:           ) : (
 202:             suggestions.map((product, index) => (
 203:               <button
 204:                 key={product.id}
 205:                 id={`admin-product-suggestion-${product.id}`}
 206:                 type="button"
 207:                 role="option"
 208:                 aria-selected={activeIndex === index}
 209:                 onMouseDown={(event) => event.preventDefault()}
 210:                 onMouseEnter={() => setActiveIndex(index)}
 211:                 onClick={() => chooseProduct(product)}
 212:                 className={`block w-full px-3 py-2 text-left hover:bg-gray-50 ${
 213:                   activeIndex === index ? "bg-gray-100" : ""
 214:                 }`}
 215:               >
 216:                 <span className="block text-sm font-medium text-gray-900">
 217:                   {product.name}
 218:                 </span>
 219:                 {product.sku && (
 220:                   <span className="mt-0.5 block text-xs text-gray-500">
 221:                     SKU: {product.sku}
 222:                   </span>
 223:                 )}
 224:               </button>
 225:             ))
 226:           )}
 227:         </div>
 228:       )}
 229:     </div>
 230:   );
 231: }
```

### `components/products/ProductCatalogFilters.tsx`
- Lines: 100 | Bytes: 2789
```
   1: "use client";
   2:
   3: import { useState } from "react";
   4:
   5: type CategoryOption = {
   6:   id: string;
   7:   name: string;
   8:   is_active: boolean;
   9: };
  10:
  11: type SubcategoryOption = {
  12:   id: string;
  13:   category_id: string;
  14:   name: string;
  15:   is_active: boolean;
  16: };
  17:
  18: type Props = {
  19:   categories: CategoryOption[];
  20:   subcategories: SubcategoryOption[];
  21:   selectedCategoryId: string;
  22:   selectedSubcategoryId: string;
  23: };
  24:
  25: export default function ProductCatalogFilters({
  26:   categories,
  27:   subcategories,
  28:   selectedCategoryId,
  29:   selectedSubcategoryId,
  30: }: Props) {
  31:   const [categoryId, setCategoryId] = useState(selectedCategoryId);
  32:   const [subcategoryId, setSubcategoryId] = useState(selectedSubcategoryId);
  33:
  34:   const activeCategories = categories.filter((category) => category.is_active);
  35:   const availableSubcategories = subcategories.filter(
  36:     (subcategory) =>
  37:       subcategory.is_active &&
  38:       Boolean(categoryId) &&
  39:       subcategory.category_id === categoryId
  40:   );
  41:
  42:   return (
  43:     <>
  44:       <div>
  45:         <label
  46:           htmlFor="admin-product-category"
  47:           className="mb-1 block text-sm font-medium"
  48:         >
  49:           Category
  50:         </label>
  51:         <select
  52:           id="admin-product-category"
  53:           name="category"
  54:           value={categoryId}
  55:           onChange={(event) => {
  56:             setCategoryId(event.target.value);
  57:             setSubcategoryId("");
  58:           }}
  59:           className="w-full rounded-md border px-3 py-2 text-sm"
  60:         >
  61:           <option value="">All categories</option>
  62:           {activeCategories.map((category) => (
  63:             <option key={category.id} value={category.id}>
  64:               {category.name}
  65:             </option>
  66:           ))}
  67:         </select>
  68:       </div>
  69:
  70:       <div>
  71:         <label
  72:           htmlFor="admin-product-subcategory"
  73:           className="mb-1 block text-sm font-medium"
  74:         >
  75:           Subcategory
  76:         </label>
  77:         <select
  78:           id="admin-product-subcategory"
  79:           name="subcategory"
  80:           value={subcategoryId}
  81:           onChange={(event) => setSubcategoryId(event.target.value)}
  82:           className="w-full rounded-md border px-3 py-2 text-sm"
  83:           disabled={!categoryId || availableSubcategories.length === 0}
  84:         >
  85:           <option value="">All subcategories</option>
  86:           {availableSubcategories.map((subcategory) => (
  87:             <option key={subcategory.id} value={subcategory.id}>
  88:               {subcategory.name}
  89:             </option>
  90:           ))}
  91:         </select>
  92:         {categoryId && availableSubcategories.length === 0 && (
  93:           <p className="mt-1 text-xs text-gray-500">
  94:             No active subcategories for this category.
  95:           </p>
  96:         )}
  97:       </div>
  98:     </>
  99:   );
 100: }
```

### `components/products/ProductRemovalAction.tsx`
- Lines: 210 | Bytes: 5507
```
   1: "use client";
   2:
   3: import { useState } from "react";
   4: import { useRouter } from "next/navigation";
   5: import { createClient } from "@/lib/supabase/client";
   6:
   7: type ProductImage = {
   8:   id: string;
   9:   image_url: string;
  10: };
  11:
  12: type Props = {
  13:   productId: string;
  14:   productName: string;
  15:   reservedQuantity: number;
  16:   images: ProductImage[];
  17: };
  18:
  19: function getStoragePath(imageUrl: string | null) {
  20:   if (!imageUrl) return null;
  21:
  22:   const marker =
  23:     "/storage/v1/object/public/product-images/";
  24:
  25:   const index = imageUrl.indexOf(marker);
  26:
  27:   if (index === -1) return null;
  28:
  29:   return decodeURIComponent(
  30:     imageUrl.slice(index + marker.length)
  31:   );
  32: }
  33:
  34: export default function ProductRemovalAction({
  35:   productId,
  36:   productName,
  37:   reservedQuantity,
  38:   images,
  39: }: Props) {
  40:   const router = useRouter();
  41:   const supabase = createClient();
  42:
  43:   const [busy, setBusy] = useState(false);
  44:   const [error, setError] = useState("");
  45:
  46:   async function handleRemove() {
  47:     const confirmed = window.confirm(
  48:       `Remove "${productName}"?\n\n` +
  49:         `â€¢ If this product has order history, it will be kept and its available stock will be set to 0.\n` +
  50:         `â€¢ If it has no order history, it will be permanently deleted.\n\n` +
  51:         `This action cannot be undone.`
  52:     );
  53:
  54:     if (!confirmed) return;
  55:
  56:     setBusy(true);
  57:     setError("");
  58:
  59:     try {
  60:       const {
  61:         data: orderItems,
  62:         error: orderError,
  63:       } = await supabase
  64:         .from("order_items")
  65:         .select("id")
  66:         .eq("product_id", productId)
  67:         .limit(1);
  68:
  69:       if (orderError) {
  70:         throw new Error(
  71:           `Could not check order history: ${orderError.message}`
  72:         );
  73:       }
  74:
  75:       const hasOrderHistory =
  76:         (orderItems ?? []).length > 0;
  77:
  78:       if (hasOrderHistory) {
  79:         const {
  80:           data: inventory,
  81:           error: inventoryFetchError,
  82:         } = await supabase
  83:           .from("inventory")
  84:           .select("reserved_quantity")
  85:           .eq("product_id", productId)
  86:           .maybeSingle();
  87:
  88:         if (inventoryFetchError) {
  89:           throw new Error(
  90:             `Could not load inventory: ${inventoryFetchError.message}`
  91:           );
  92:         }
  93:
  94:         if (!inventory) {
  95:           throw new Error(
  96:             "Inventory record was not found for this product."
  97:           );
  98:         }
  99:
 100:         const reserved = Math.max(
 101:           Number(
 102:             inventory.reserved_quantity ??
 103:               reservedQuantity ??
 104:               0
 105:           ),
 106:           0
 107:         );
 108:
 109:         const {
 110:           error: inventoryUpdateError,
 111:         } = await supabase
 112:           .from("inventory")
 113:           .update({
 114:             quantity: reserved,
 115:           })
 116:           .eq("product_id", productId);
 117:
 118:         if (inventoryUpdateError) {
 119:           throw new Error(
 120:             `Could not set product stock to zero available: ${inventoryUpdateError.message}`
 121:           );
 122:         }
 123:
 124:         window.alert(
 125:           reserved > 0
 126:             ? `Product kept because it has order history. Available stock is now 0 and ${reserved} reserved item(s) were preserved.`
 127:             : "Product kept because it has order history. Available stock is now 0."
 128:         );
 129:
 130:         router.refresh();
 131:         return;
 132:       }
 133:
 134:       const storagePaths = images
 135:         .map((image) => getStoragePath(image.image_url))
 136:         .filter(
 137:           (path): path is string => Boolean(path)
 138:         );
 139:
 140:       const {
 141:         error: productDeleteError,
 142:       } = await supabase
 143:         .from("products")
 144:         .delete()
 145:         .eq("id", productId);
 146:
 147:       if (productDeleteError) {
 148:         throw new Error(
 149:           `Could not delete product: ${productDeleteError.message}`
 150:         );
 151:       }
 152:
 153:       if (storagePaths.length > 0) {
 154:         const {
 155:           error: storageError,
 156:         } = await supabase.storage
 157:           .from("product-images")
 158:           .remove(storagePaths);
 159:
 160:         if (storageError) {
 161:           window.alert(
 162:             `Product deleted successfully, but some image files could not be removed from Storage:\n\n${storageError.message}`
 163:           );
 164:         }
 165:       }
 166:
 167:       router.push("/admin/products");
 168:       router.refresh();
 169:     } catch (removeError) {
 170:       setError(
 171:         removeError instanceof Error
 172:           ? removeError.message
 173:           : "Failed to remove product."
 174:       );
 175:     } finally {
 176:       setBusy(false);
 177:     }
 178:   }
 179:
 180:   return (
 181:     <section className="rounded-lg border border-red-200 bg-white p-6">
 182:       <div className="mb-5">
 183:         <h3 className="font-semibold text-red-700">
 184:           Remove Product
 185:         </h3>
 186:
 187:         <p className="mt-1 text-sm text-gray-500">
 188:           Products with order history are preserved and their
 189:           available stock is set to 0. Products without order
 190:           history are permanently deleted.
 191:         </p>
 192:       </div>
 193:
 194:       {error && (
 195:         <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
 196:           {error}
 197:         </div>
 198:       )}
 199:
 200:       <button
 201:         type="button"
 202:         onClick={handleRemove}
 203:         disabled={busy}
 204:         className="rounded-md border border-red-300 px-5 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
 205:       >
 206:         {busy ? "Removing..." : "Remove Product"}
 207:       </button>
 208:     </section>
 209:   );
 210: }
```

### `components/product-ordering/ProductOrderingManager.tsx`
- Lines: 1037 | Bytes: 36007
```
   1: "use client";
   2:
   3: import { useMemo, useState } from "react";
   4: import { createClient } from "@/lib/supabase/client";
   5:
   6: type ProductImage = {
   7:   image_url: string;
   8:   alt_text: string | null;
   9:   display_order: number;
  10: };
  11:
  12: type Product = {
  13:   id: string;
  14:   name: string;
  15:   slug: string;
  16:   sku: string | null;
  17:   category_id: string | null;
  18:   subcategory_id: string | null;
  19:   is_active: boolean;
  20:   display_order: number | null;
  21:   product_images: ProductImage[] | null;
  22: };
  23:
  24: type Category = {
  25:   id: string;
  26:   name: string;
  27:   slug: string;
  28: };
  29:
  30: type Subcategory = {
  31:   id: string;
  32:   category_id: string;
  33:   name: string;
  34:   slug: string;
  35: };
  36:
  37: type CollectionCard = {
  38:   slot: number;
  39:   collection_type: "category" | "subcategory";
  40:   category_id: string | null;
  41:   subcategory_id: string | null;
  42:   heading: string;
  43:   subheading: string;
  44:   font_family: string;
  45:   font_size: string;
  46:   subheading_font_size?: string;
  47:   font_style: "normal" | "italic";
  48:   font_weight: "400" | "500" | "600" | "700";
  49:   text_color: string;
  50:   background_color: string;
  51: };
  52:
  53: type MerchandisingConfig = {
  54:   collectionCards: CollectionCard[];
  55:   newArrivals: string[];
  56: };
  57:
  58: type Props = {
  59:   products: Product[];
  60:   categories: Category[];
  61:   subcategories: Subcategory[];
  62:   config: MerchandisingConfig;
  63: };
  64:
  65: const MERCHANDISING_KEY = "homepage_merchandising";
  66:
  67: function defaultCard(slot: number): CollectionCard {
  68:   return {
  69:     slot,
  70:     collection_type: "category",
  71:     category_id: null,
  72:     subcategory_id: null,
  73:     heading: "",
  74:     subheading: "",
  75:     font_family: "Georgia, serif",
  76:     font_size: "28",
  77:     subheading_font_size: "18",
  78:     font_style: "normal",
  79:     font_weight: "600",
  80:     text_color: "#111111",
  81:     background_color: "#F3F0E7",
  82:   };
  83: }
  84:
  85: export default function ProductOrderingManager({
  86:   products,
  87:   categories,
  88:   subcategories,
  89:   config,
  90: }: Props) {
  91:   const supabase = createClient();
  92:
  93:   const [ordered, setOrdered] = useState<Product[]>(() =>
  94:     [...products].sort(
  95:       (a: Product, b: Product) =>
  96:         (a.display_order ?? Number.MAX_SAFE_INTEGER) -
  97:         (b.display_order ?? Number.MAX_SAFE_INTEGER)
  98:     )
  99:   );
 100:
 101:   const [search, setSearch] = useState<string>("");
 102:   const [visibleCount, setVisibleCount] = useState<number>(10);
 103:   const [categoryFilter, setCategoryFilter] = useState<string>("");
 104:   const [subcategoryFilter, setSubcategoryFilter] = useState<string>("");
 105:   const [draggedId, setDraggedId] = useState<string | null>(null);
 106:   const [savingOrder, setSavingOrder] = useState<boolean>(false);
 107:
 108:   const [cards, setCards] = useState<CollectionCard[]>(() => {
 109:     const saved = Array.isArray(config.collectionCards)
 110:       ? config.collectionCards
 111:       : [];
 112:
 113:     return [1, 2, 3, 4, 5, 6].map((slot: number) => {
 114:       const found = saved.find(
 115:         (card: CollectionCard) => card.slot === slot
 116:       );
 117:       return found ? { ...defaultCard(slot), ...found } : defaultCard(slot);
 118:     });
 119:   });
 120:
 121:   const [newArrivals, setNewArrivals] = useState<string[]>(
 122:     Array.isArray(config.newArrivals) ? [...config.newArrivals] : []
 123:   );
 124:
 125:   const [newSearch, setNewSearch] = useState<string>("");
 126:   const [newCategory, setNewCategory] = useState<string>("");
 127:   const [newSubcategory, setNewSubcategory] = useState<string>("");
 128:   const [savingHomepage, setSavingHomepage] = useState<boolean>(false);
 129:
 130:   const categoryMap = useMemo(
 131:     () =>
 132:       new Map<string, string>(
 133:         categories.map(
 134:           (category: Category): [string, string] => [
 135:             category.id,
 136:             category.name,
 137:           ]
 138:         )
 139:       ),
 140:     [categories]
 141:   );
 142:
 143:   const subcategoryMap = useMemo(
 144:     () =>
 145:       new Map<string, string>(
 146:         subcategories.map(
 147:           (subcategory: Subcategory): [string, string] => [
 148:             subcategory.id,
 149:             subcategory.name,
 150:           ]
 151:         )
 152:       ),
 153:     [subcategories]
 154:   );
 155:
 156:   const filteredProducts = useMemo<Product[]>(() => {
 157:     const query = search.trim().toLowerCase();
 158:
 159:     return ordered.filter((product: Product) => {
 160:       const matchesSearch =
 161:         query.length === 0 ||
 162:         product.name.toLowerCase().includes(query) ||
 163:         (product.sku ?? "").toLowerCase().includes(query);
 164:
 165:       const matchesCategory =
 166:         categoryFilter.length === 0 ||
 167:         product.category_id === categoryFilter;
 168:
 169:       const matchesSubcategory =
 170:         subcategoryFilter.length === 0 ||
 171:         product.subcategory_id === subcategoryFilter;
 172:
 173:       return matchesSearch && matchesCategory && matchesSubcategory;
 174:     });
 175:   }, [ordered, search, categoryFilter, subcategoryFilter]);
 176:
 177:   const visibleProducts = filteredProducts.slice(0, visibleCount);
 178:   const hasMoreProducts = visibleProducts.length < filteredProducts.length;
 179:
 180:   function handleDrop(targetId: string): void {
 181:     if (!draggedId || draggedId === targetId) return;
 182:
 183:     setOrdered((current: Product[]) => {
 184:       const fromIndex = current.findIndex(
 185:         (product: Product) => product.id === draggedId
 186:       );
 187:       const toIndex = current.findIndex(
 188:         (product: Product) => product.id === targetId
 189:       );
 190:
 191:       if (fromIndex < 0 || toIndex < 0) return current;
 192:
 193:       const next = [...current];
 194:       const [moved] = next.splice(fromIndex, 1);
 195:       next.splice(toIndex, 0, moved);
 196:
 197:       return next;
 198:     });
 199:
 200:     setDraggedId(null);
 201:   }
 202:
 203:   async function saveGlobalOrder(): Promise<void> {
 204:     setSavingOrder(true);
 205:
 206:     try {
 207:       const results = await Promise.all(
 208:         ordered.map(
 209:           (product: Product, index: number) =>
 210:             supabase
 211:               .from("products")
 212:               .update({ display_order: index + 1 })
 213:               .eq("id", product.id)
 214:         )
 215:       );
 216:
 217:       const failed = results.find(
 218:         (result: { error: Error | null }) => result.error
 219:       );
 220:
 221:       if (failed?.error) {
 222:         throw failed.error;
 223:       }
 224:
 225:       setOrdered((current: Product[]) =>
 226:         current.map((product: Product, index: number) => ({
 227:           ...product,
 228:           display_order: index + 1,
 229:         }))
 230:       );
 231:
 232:       alert("Product order saved.");
 233:     } catch (error) {
 234:       alert(
 235:         `Failed to save product order: ${
 236:           error instanceof Error ? error.message : "Unknown error"
 237:         }`
 238:       );
 239:     } finally {
 240:       setSavingOrder(false);
 241:     }
 242:   }
 243:
 244:   function updateCard(
 245:     slot: number,
 246:     patch: Partial<CollectionCard>
 247:   ): void {
 248:     setCards((current: CollectionCard[]) =>
 249:       current.map(
 250:         (card: CollectionCard): CollectionCard =>
 251:           card.slot === slot ? { ...card, ...patch } : card
 252:       )
 253:     );
 254:   }
 255:
 256:   const availableNewArrivals = useMemo<Product[]>(() => {
 257:     const query = newSearch.trim().toLowerCase();
 258:
 259:     return ordered.filter((product: Product) => {
 260:       const alreadySelected = newArrivals.includes(product.id);
 261:
 262:       const matchesSearch =
 263:         query.length === 0 ||
 264:         product.name.toLowerCase().includes(query) ||
 265:         (product.sku ?? "").toLowerCase().includes(query);
 266:
 267:       const matchesCategory =
 268:         newCategory.length === 0 ||
 269:         product.category_id === newCategory;
 270:
 271:       const matchesSubcategory =
 272:         newSubcategory.length === 0 ||
 273:         product.subcategory_id === newSubcategory;
 274:
 275:       return (
 276:         !alreadySelected &&
 277:         matchesSearch &&
 278:         matchesCategory &&
 279:         matchesSubcategory
 280:       );
 281:     });
 282:   }, [ordered, newArrivals, newSearch, newCategory, newSubcategory]);
 283:
 284:   function moveNewArrival(index: number, direction: -1 | 1): void {
 285:     const targetIndex = index + direction;
 286:
 287:     if (
 288:       targetIndex < 0 ||
 289:       targetIndex >= newArrivals.length
 290:     ) {
 291:       return;
 292:     }
 293:
 294:     setNewArrivals((current: string[]) => {
 295:       const next = [...current];
 296:       const currentId = next[index];
 297:       next[index] = next[targetIndex];
 298:       next[targetIndex] = currentId;
 299:       return next;
 300:     });
 301:   }
 302:
 303:   async function saveHomepage(): Promise<void> {
 304:     setSavingHomepage(true);
 305:
 306:     try {
 307:       const payload = JSON.stringify({
 308:         collectionCards: cards,
 309:         newArrivals,
 310:       });
 311:
 312:       const { data: existing, error: readError } = await supabase
 313:         .from("homepage_sections")
 314:         .select("id")
 315:         .eq("section_key", MERCHANDISING_KEY)
 316:         .maybeSingle();
 317:
 318:       if (readError) throw readError;
 319:
 320:       if (existing) {
 321:         const { error } = await supabase
 322:           .from("homepage_sections")
 323:           .update({
 324:             section_type: "merchandising",
 325:             description: payload,
 326:             is_active: true,
 327:           })
 328:           .eq("id", existing.id);
 329:
 330:         if (error) throw error;
 331:       } else {
 332:         const { error } = await supabase
 333:           .from("homepage_sections")
 334:           .insert({
 335:             section_key: MERCHANDISING_KEY,
 336:             section_type: "merchandising",
 337:             description: payload,
 338:             display_order: 999,
 339:             is_active: true,
 340:           });
 341:
 342:         if (error) throw error;
 343:       }
 344:
 345:       alert("Homepage configuration saved.");
 346:     } catch (error) {
 347:       alert(
 348:         `Failed to save homepage configuration: ${
 349:           error instanceof Error ? error.message : "Unknown error"
 350:         }`
 351:       );
 352:     } finally {
 353:       setSavingHomepage(false);
 354:     }
 355:   }
 356:
 357:   return (
 358:     <div className="space-y-8">
 359:       <section className="rounded-2xl border bg-white p-6 shadow-sm">
 360:         <div className="mb-5">
 361:           <p className="text-xs uppercase tracking-[0.18em] text-gray-500">
 362:             Products
 363:           </p>
 364:           <h1 className="text-3xl font-semibold">Product Ordering</h1>
 365:           <p className="mt-2 text-sm text-gray-500">
 366:             Drag products into the global order used by the storefront.
 367:           </p>
 368:         </div>
 369:
 370:         <div className="mb-5 grid gap-3 md:grid-cols-4">
 371:           <input
 372:             value={search}
 373:             onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
 374:               setSearch(event.target.value);
 375:               setVisibleCount(10);
 376:             }}
 377:             placeholder="Search products or SKU..."
 378:             className="rounded-lg border px-3 py-2 text-sm"
 379:           />
 380:
 381:           <select
 382:             value={categoryFilter}
 383:             onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
 384:               setCategoryFilter(event.target.value);
 385:               setSubcategoryFilter("");
 386:               setVisibleCount(10);
 387:             }}
 388:             className="rounded-lg border px-3 py-2 text-sm"
 389:           >
 390:             <option value="">All Categories</option>
 391:             {categories.map((category: Category) => (
 392:               <option key={category.id} value={category.id}>
 393:                 {category.name}
 394:               </option>
 395:             ))}
 396:           </select>
 397:
 398:           <select
 399:             value={subcategoryFilter}
 400:             onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
 401:               setSubcategoryFilter(event.target.value);
 402:               setVisibleCount(10);
 403:             }}
 404:             className="rounded-lg border px-3 py-2 text-sm"
 405:           >
 406:             <option value="">All Subcategories</option>
 407:             {subcategories
 408:               .filter(
 409:                 (item: Subcategory) =>
 410:                   categoryFilter.length === 0 ||
 411:                   item.category_id === categoryFilter
 412:               )
 413:               .map((item: Subcategory) => (
 414:                 <option key={item.id} value={item.id}>
 415:                   {item.name}
 416:                 </option>
 417:               ))}
 418:           </select>
 419:
 420:           <button
... TRUNCATED after 420 lines; file has 1037 total lines.
```

### `components/categories/CategoryForm.tsx`
- Lines: 335 | Bytes: 9178
```
   1: "use client";
   2:
   3: import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";
   4:
   5: import { FormEvent, useState } from "react";
   6: import { useRouter } from "next/navigation";
   7: import { createClient } from "@/lib/supabase/client";
   8:
   9: const MAX_IMAGE_SIZE = 25 * 1024 * 1024;
  10:
  11: const ALLOWED_IMAGE_TYPES = [
  12:   "image/jpeg",
  13:   "image/png",
  14:   "image/webp",
  15:   "image/gif",
  16: ];
  17:
  18: export default function CategoryForm() {
  19:   const router = useRouter();
  20:   const supabase = createClient();
  21:
  22:   const [name, setName] = useState("");
  23:   const [slug, setSlug] = useState("");
  24:   const [description, setDescription] = useState("");
  25:   const [isActive, setIsActive] = useState(true);
  26:
  27:   const [imageFile, setImageFile] = useState<File | null>(null);
  28:   const [imagePreview, setImagePreview] = useState<string | null>(null);
  29:
  30:   const [saving, setSaving] = useState(false);
  31:   const [error, setError] = useState("");
  32:
  33:   function handleNameChange(value: string) {
  34:     setName(value);
  35:
  36:     if (!slug) {
  37:       setSlug(
  38:         value
  39:           .toLowerCase()
  40:           .trim()
  41:           .replace(/[^a-z0-9]+/g, "-")
  42:           .replace(/^-+|-+$/g, ""),
  43:       );
  44:     }
  45:   }
  46:
  47:   function handleImageChange(file: File | undefined) {
  48:     if (!file) return;
  49:
  50:     setError("");
  51:
  52:     if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
  53:       setError("Please select a JPG, PNG, WebP, or GIF image.");
  54:       return;
  55:     }
  56:
  57:     if (file.size > MAX_IMAGE_SIZE) {
  58:       setError("Source image must be 25 MB or less; optimized upload limit is 5 MB.");
  59:       return;
  60:     }
  61:
  62:     setImageFile(file);
  63:
  64:     const previewUrl = URL.createObjectURL(file);
  65:     setImagePreview(previewUrl);
  66:   }
  67:
  68:   async function handleSubmit(
  69:     event: FormEvent<HTMLFormElement>,
  70:   ) {
  71:     event.preventDefault();
  72:
  73:     setError("");
  74:
  75:     const cleanName = name.trim();
  76:     const cleanSlug = slug.trim().toLowerCase();
  77:
  78:     if (!cleanName) {
  79:       setError("Category name is required.");
  80:       return;
  81:     }
  82:
  83:     if (!cleanSlug) {
  84:       setError("Category slug is required.");
  85:       return;
  86:     }
  87:
  88:     if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
  89:       setError(
  90:         "Slug can contain only lowercase letters, numbers, and hyphens.",
  91:       );
  92:       return;
  93:     }
  94:
  95:     setSaving(true);
  96:
  97:     let createdCategoryId: string | null = null;
  98:     let uploadedPath: string | null = null;
  99:
 100:     try {
 101:       // 1. Create the category first so we have its UUID.
 102:       const { data: category, error: insertError } = await supabase
 103:         .from("categories")
 104:         .insert({
 105:           name: cleanName,
 106:           slug: cleanSlug,
 107:           description: description.trim() || null,
 108:           is_active: isActive,
 109:         })
 110:         .select("id")
 111:         .single();
 112:
 113:       if (insertError) {
 114:         if (insertError.code === "23505") {
 115:           setError(
 116:             "A category with this slug already exists. Please use a different slug.",
 117:           );
 118:         } else {
 119:           setError(insertError.message);
 120:         }
 121:
 122:         setSaving(false);
 123:         return;
 124:       }
 125:
 126:       createdCategoryId = category.id;
 127:
 128:       // 2. Upload category image if one was selected.
 129:       if (imageFile) {
 130:         const optimizedImageFile = await prepareImageForUpload(imageFile, "category");
 131:         const extension =
 132:           optimizedImageFile.type === "image/jpeg"
 133:             ? "jpg"
 134:             : optimizedImageFile.name.split(".").pop()?.toLowerCase() || "webp";
 135:
 136:         const path = `categories/${createdCategoryId}/${Date.now()}.${extension}`;
 137:
 138:         const { error: uploadError } = await supabase.storage
 139:           .from("product-images")
 140:           .upload(path, optimizedImageFile, {
 141:             cacheControl: "3600",
 142:             upsert: false,
 143:             contentType: optimizedImageFile.type,
 144:           });
 145:
 146:         if (uploadError) {
 147:           await supabase
 148:             .from("categories")
 149:             .delete()
 150:             .eq("id", createdCategoryId);
 151:
 152:           throw new Error(uploadError.message);
 153:         }
 154:
 155:         uploadedPath = path;
 156:
 157:         const { data } = supabase.storage
 158:           .from("product-images")
 159:           .getPublicUrl(path);
 160:
 161:         // 3. Save the public image URL on the category.
 162:         const { error: imageUpdateError } = await supabase
 163:           .from("categories")
 164:           .update({
 165:             image_url: data.publicUrl,
 166:             updated_at: new Date().toISOString(),
 167:           })
 168:           .eq("id", createdCategoryId);
 169:
 170:         if (imageUpdateError) {
 171:           await supabase.storage
 172:             .from("product-images")
 173:             .remove([uploadedPath]);
 174:
 175:           await supabase
 176:             .from("categories")
 177:             .delete()
 178:             .eq("id", createdCategoryId);
 179:
 180:           throw new Error(imageUpdateError.message);
 181:         }
 182:       }
 183:
 184:       router.push("/admin/categories");
 185:       router.refresh();
 186:     } catch (err) {
 187:       setError(
 188:         err instanceof Error
 189:           ? err.message
 190:           : "Failed to create category.",
 191:       );
 192:     } finally {
 193:       setSaving(false);
 194:     }
 195:   }
 196:
 197:   return (
 198:     <form
 199:       onSubmit={handleSubmit}
 200:       className="max-w-2xl rounded-lg border bg-white p-6"
 201:     >
 202:       <div className="space-y-5">
 203:         <div>
 204:           <label className="mb-1 block text-sm font-medium">
 205:             Category Name
 206:           </label>
 207:
 208:           <input
 209:             required
 210:             value={name}
 211:             onChange={(event) =>
 212:               handleNameChange(event.target.value)
 213:             }
 214:             placeholder="Jute Bags"
 215:             className="w-full rounded-md border px-3 py-2 outline-none focus:ring-1"
 216:           />
 217:         </div>
 218:
 219:         <div>
 220:           <label className="mb-1 block text-sm font-medium">
 221:             Slug
 222:           </label>
 223:
 224:           <input
 225:             required
 226:             value={slug}
 227:             onChange={(event) =>
 228:               setSlug(event.target.value.toLowerCase())
 229:             }
 230:             placeholder="jute-bags"
 231:             className="w-full rounded-md border px-3 py-2 outline-none focus:ring-1"
 232:           />
 233:
 234:           <p className="mt-1 text-xs text-gray-500">
 235:             URL-safe identifier. Must be unique.
 236:           </p>
 237:         </div>
 238:
 239:         <div>
 240:           <label className="mb-1 block text-sm font-medium">
 241:             Description
 242:           </label>
 243:
 244:           <textarea
 245:             rows={4}
 246:             value={description}
 247:             onChange={(event) =>
 248:               setDescription(event.target.value)
 249:             }
 250:             placeholder="Eco-friendly products made from natural materials."
 251:             className="w-full rounded-md border px-3 py-2 outline-none focus:ring-1"
 252:           />
 253:         </div>
 254:
 255:         {/* Category Image */}
 256:         <div>
 257:           <label
 258:             htmlFor="category-image"
 259:             className="mb-2 block text-sm font-medium"
 260:           >
 261:             Category Image
 262:           </label>
 263:
 264:           {imagePreview && (
 265:             <div className="mb-4 overflow-hidden rounded-lg border bg-gray-50">
 266:               <img
 267:                 src={imagePreview}
 268:                 alt={`${name || "Category"} category`}
 269:                 className="h-48 w-full object-cover"
 270:               />
 271:             </div>
 272:           )}
 273:
 274:           <input
 275:             id="category-image"
 276:             type="file"
 277:             accept="image/jpeg,image/png,image/webp,image/gif"
 278:             onChange={(event) =>
 279:               handleImageChange(event.target.files?.[0])
 280:             }
 281:             className="block w-full text-sm"
 282:           />
 283:
 284:           <p className="mt-2 text-xs text-gray-500">
 285:             JPG, PNG, WebP or GIF Â· Source up to 25 MB; optimized upload up to 5 MB
 286:           </p>
 287:
 288:           {imageFile && (
 289:             <p className="mt-1 text-xs text-gray-600">
 290:               Selected: {imageFile.name}
 291:             </p>
 292:           )}
 293:         </div>
 294:
 295:         <label className="flex items-center gap-3">
 296:           <input
 297:             type="checkbox"
 298:             checked={isActive}
 299:             onChange={(event) =>
 300:               setIsActive(event.target.checked)
 301:             }
 302:           />
 303:
 304:           <span className="text-sm font-medium">
 305:             Active
 306:           </span>
 307:         </label>
 308:
 309:         {error && (
 310:           <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
 311:             {error}
 312:           </div>
 313:         )}
 314:
 315:         <div className="flex justify-end gap-3">
 316:           <button
 317:             type="button"
 318:             onClick={() => router.push("/admin/categories")}
 319:             className="rounded-md border px-4 py-2 text-sm font-medium"
 320:           >
 321:             Cancel
 322:           </button>
 323:
 324:           <button
 325:             type="submit"
 326:             disabled={saving}
 327:             className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
 328:           >
 329:             {saving ? "Creating..." : "Create Category"}
 330:           </button>
 331:         </div>
 332:       </div>
 333:     </form>
 334:   );
 335: }
```

### `components/categories/CategoryEditForm.tsx`
- Lines: 402 | Bytes: 10459
```
   1: "use client";
   2:
   3: import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";
   4:
   5: import { FormEvent, useEffect, useState } from "react";
   6: import { useRouter } from "next/navigation";
   7: import { createClient } from "@/lib/supabase/client";
   8:
   9: type Category = {
  10:   id: string;
  11:   name: string;
  12:   slug: string;
  13:   description: string | null;
  14:   image_url?: string | null;
  15:   is_active: boolean;
  16: };
  17:
  18: type CategoryEditFormProps = {
  19:   category: Category;
  20: };
  21:
  22: const MAX_IMAGE_SIZE = 25 * 1024 * 1024;
  23:
  24: const ALLOWED_IMAGE_TYPES = [
  25:   "image/jpeg",
  26:   "image/png",
  27:   "image/webp",
  28:   "image/gif",
  29: ];
  30:
  31: export default function CategoryEditForm({
  32:   category,
  33: }: CategoryEditFormProps) {
  34:   const router = useRouter();
  35:   const supabase = createClient();
  36:
  37:   const [name, setName] = useState(category.name);
  38:   const [slug, setSlug] = useState(category.slug);
  39:   const [description, setDescription] = useState(
  40:     category.description ?? "",
  41:   );
  42:
  43:   const [imageUrl, setImageUrl] = useState<string | null>(
  44:     category.image_url ?? null,
  45:   );
  46:   const [imageFile, setImageFile] = useState<File | null>(null);
  47:   const [imagePreview, setImagePreview] = useState<string | null>(
  48:     category.image_url ?? null,
  49:   );
  50:
  51:   const [saving, setSaving] = useState(false);
  52:   const [hasSubcategories, setHasSubcategories] =
  53:     useState<boolean | null>(null);
  54:   const [error, setError] = useState("");
  55:
  56:   useEffect(() => {
  57:     if (!imageFile) {
  58:       setImagePreview(imageUrl);
  59:       return;
  60:     }
  61:
  62:     const objectUrl = URL.createObjectURL(imageFile);
  63:     setImagePreview(objectUrl);
  64:
  65:     return () => URL.revokeObjectURL(objectUrl);
  66:   }, [imageFile, imageUrl]);
  67:
  68:   // CATEGORY_SUBCATEGORY_CHECK
  69:   useEffect(() => {
  70:     let cancelled = false;
  71:
  72:     async function checkSubcategories() {
  73:       const { data, error } = await supabase
  74:         .from("subcategories")
  75:         .select("id")
  76:         .eq("category_id", category.id)
  77:         .limit(1);
  78:
  79:       if (cancelled) return;
  80:
  81:       if (error) {
  82:         console.error("Category subcategory check error:", error);
  83:         setHasSubcategories(null);
  84:         return;
  85:       }
  86:
  87:       setHasSubcategories((data ?? []).length > 0);
  88:     }
  89:
  90:     checkSubcategories();
  91:
  92:     return () => {
  93:       cancelled = true;
  94:     };
  95:   }, [category.id]);
  96:
  97:   function handleImageChange(file: File | undefined) {
  98:     if (!file) return;
  99:
 100:     setError("");
 101:
 102:     if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
 103:       setError("Please select a JPG, PNG, WebP, or GIF image.");
 104:       return;
 105:     }
 106:
 107:     if (file.size > MAX_IMAGE_SIZE) {
 108:       setError("Source image must be 25 MB or less; optimized upload limit is 5 MB.");
 109:       return;
 110:     }
 111:
 112:     setImageFile(file);
 113:   }
 114:
 115:   async function handleRemoveCategory() {
 116:     setError("");
 117:
 118:     if (hasSubcategories === null) {
 119:       setError("Unable to verify subcategories right now. Please try again.");
 120:       return;
 121:     }
 122:
 123:     if (hasSubcategories) {
 124:       setError("This category has subcategories. Remove them first.");
 125:       return;
 126:     }
 127:
 128:     const confirmed = window.confirm(
 129:       `Remove "${category.name}"? This action cannot be undone.`
 130:     );
 131:
 132:     if (!confirmed) return;
 133:
 134:     setSaving(true);
 135:
 136:     try {
 137:       // Final guard immediately before DELETE.
 138:       const {
 139:         data: currentSubcategories,
 140:         error: subcategoryError,
 141:       } = await supabase
 142:         .from("subcategories")
 143:         .select("id")
 144:         .eq("category_id", category.id)
 145:         .limit(1);
 146:
 147:       if (subcategoryError) {
 148:         throw new Error(subcategoryError.message);
 149:       }
 150:
 151:       if ((currentSubcategories ?? []).length > 0) {
 152:         setHasSubcategories(true);
 153:         throw new Error("This category has subcategories. Remove them first.");
 154:       }
 155:
 156:       const { error: deleteError } = await supabase
 157:         .from("categories")
 158:         .delete()
 159:         .eq("id", category.id);
 160:
 161:       if (deleteError) {
 162:         throw new Error(deleteError.message);
 163:       }
 164:
 165:       router.push("/admin/categories");
 166:       router.refresh();
 167:     } catch (removeError) {
 168:       setError(
 169:         removeError instanceof Error
 170:           ? `Could not remove category: ${removeError.message}`
 171:           : "Could not remove category."
 172:       );
 173:       setSaving(false);
 174:     }
 175:   }
 176:
 177:   async function uploadCategoryImage(file: File) {
 178:     file = await prepareImageForUpload(file, "category");
 179:     const extension =
 180:       file.type === "image/jpeg"
 181:         ? "jpg"
 182:         : file.type.split("/")[1];
 183:
 184:     const path = `categories/${category.id}/${Date.now()}.${extension}`;
 185:
 186:     const { error: uploadError } = await supabase.storage
 187:       .from("product-images")
 188:       .upload(path, file, {
 189:         cacheControl: "3600",
 190:         upsert: false,
 191:         contentType: file.type,
 192:       });
 193:
 194:     if (uploadError) {
 195:       throw new Error(uploadError.message);
 196:     }
 197:
 198:     const { data } = supabase.storage
 199:       .from("product-images")
 200:       .getPublicUrl(path);
 201:
 202:     return {
 203:       url: data.publicUrl,
 204:       path,
 205:     };
 206:   }
 207:
 208:   async function handleSubmit(event: FormEvent<HTMLFormElement>) {
 209:     event.preventDefault();
 210:
 211:     setSaving(true);
 212:     setError("");
 213:
 214:     let uploadedPath: string | null = null;
 215:
 216:     try {
 217:       let finalImageUrl = imageUrl;
 218:
 219:       if (imageFile) {
 220:         const uploaded = await uploadCategoryImage(imageFile);
 221:
 222:         finalImageUrl = uploaded.url;
 223:         uploadedPath = uploaded.path;
 224:       }
 225:
 226:       const { error: updateError } = await supabase
 227:         .from("categories")
 228:         .update({
 229:           name: name.trim(),
 230:           slug: slug.trim(),
 231:           description: description.trim() || null,
 232:           image_url: finalImageUrl,
 233:           updated_at: new Date().toISOString(),
 234:         })
 235:         .eq("id", category.id);
 236:
 237:       if (updateError) {
 238:         if (uploadedPath) {
 239:           await supabase.storage
 240:             .from("product-images")
 241:             .remove([uploadedPath]);
 242:         }
 243:
 244:         throw new Error(updateError.message);
 245:       }
 246:
 247:       setImageUrl(finalImageUrl);
 248:       setImageFile(null);
 249:
 250:       router.refresh();
 251:     } catch (err) {
 252:       setError(
 253:         err instanceof Error
 254:           ? err.message
 255:           : "Failed to update category.",
 256:       );
 257:     } finally {
 258:       setSaving(false);
 259:     }
 260:   }
 261:
 262:   return (
 263:     <form onSubmit={handleSubmit} className="space-y-6">
 264:       <div>
 265:         <label
 266:           htmlFor="name"
 267:           className="mb-2 block text-sm font-medium"
 268:         >
 269:           Name
 270:         </label>
 271:
 272:         <input
 273:           id="name"
 274:           type="text"
 275:           value={name}
 276:           onChange={(event) => setName(event.target.value)}
 277:           required
 278:           className="w-full rounded-md border px-3 py-2"
 279:         />
 280:       </div>
 281:
 282:       <div>
 283:         <label
 284:           htmlFor="slug"
 285:           className="mb-2 block text-sm font-medium"
 286:         >
 287:           Slug
 288:         </label>
 289:
 290:         <input
 291:           id="slug"
 292:           type="text"
 293:           value={slug}
 294:           onChange={(event) => setSlug(event.target.value)}
 295:           required
 296:           className="w-full rounded-md border px-3 py-2"
 297:         />
 298:       </div>
 299:
 300:       <div>
 301:         <label
 302:           htmlFor="description"
 303:           className="mb-2 block text-sm font-medium"
 304:         >
 305:           Description
 306:         </label>
 307:
 308:         <textarea
 309:           id="description"
 310:           value={description}
 311:           onChange={(event) => setDescription(event.target.value)}
 312:           rows={5}
 313:           className="w-full rounded-md border px-3 py-2"
 314:         />
 315:       </div>
 316:
 317:       {/* Category Image */}
 318:       <div>
 319:         <label className="mb-2 block text-sm font-medium">
 320:           Category Image
 321:         </label>
 322:
 323:         {imagePreview && (
 324:           <div className="mb-4 overflow-hidden rounded-lg border bg-gray-50">
 325:             <img
 326:               src={imagePreview}
 327:               alt={`${name} category`}
 328:               className="h-48 w-full object-cover"
 329:             />
 330:           </div>
 331:         )}
 332:
 333:         <input
 334:           id="category-image"
 335:           type="file"
 336:           accept="image/jpeg,image/png,image/webp,image/gif"
 337:           onChange={(event) =>
 338:             handleImageChange(event.target.files?.[0])
 339:           }
 340:           className="block w-full text-sm"
 341:         />
 342:
 343:         <p className="mt-2 text-xs text-gray-500">
 344:           JPG, PNG, WebP or GIF Â· Source up to 25 MB; optimized upload up to 5 MB
 345:         </p>
 346:
 347:         {imageFile && (
 348:           <p className="mt-1 text-xs text-gray-600">
 349:             New image selected: {imageFile.name}
 350:           </p>
 351:         )}
 352:       </div>
 353:
 354:
 355:         <div className="rounded-lg border border-red-200 bg-red-50 p-5">
 356:           <h3 className="font-semibold text-red-700">
 357:             Remove Category
 358:           </h3>
 359:
 360:           {hasSubcategories === null ? (
 361:             <p className="mt-1 text-sm text-gray-600">
 362:               Checking subcategories...
 363:             </p>
 364:           ) : hasSubcategories ? (
 365:             <p className="mt-1 text-sm text-gray-600">
 366:               This category has subcategories. Remove all
 367:               subcategories first.
 368:             </p>
 369:           ) : (
 370:             <>
 371:               <p className="mt-1 text-sm text-gray-600">
 372:                 This category has no subcategories and can be removed.
 373:               </p>
 374:
 375:               <button
 376:                 type="button"
 377:                 onClick={handleRemoveCategory}
 378:                 disabled={saving}
 379:                 className="mt-4 rounded-md border border-red-300 bg-white px-5 py-2.5 text-sm font-medium text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
 380:               >
 381:                 {saving ? "Removing..." : "Remove Category"}
 382:               </button>
 383:             </>
 384:           )}
 385:         </div>
 386:
 387:       {error && (
 388:         <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
 389:           {error}
 390:         </div>
 391:       )}
 392:
 393:       <button
 394:         type="submit"
 395:         disabled={saving}
 396:         className="rounded-md bg-black px-5 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
 397:       >
 398:         {saving ? "Saving..." : "Save Changes"}
 399:       </button>
 400:     </form>
 401:   );
 402: }
```

### `components/categories/subcategories/SubcategoryForm.tsx`
- Lines: 226 | Bytes: 5733
```
   1: "use client";
   2:
   3: import { FormEvent, useState } from "react";
   4: import { useRouter } from "next/navigation";
   5: import { createClient } from "@/lib/supabase/client";
   6:
   7: type Props = {
   8:   categoryId: string;
   9: };
  10:
  11: export default function SubcategoryForm({
  12:   categoryId,
  13: }: Props) {
  14:   const router = useRouter();
  15:   const supabase = createClient();
  16:
  17:   const [name, setName] = useState("");
  18:   const [slug, setSlug] = useState("");
  19:   const [description, setDescription] = useState("");
  20:   const [displayOrder, setDisplayOrder] = useState("0");
  21:   const [isActive, setIsActive] = useState(true);
  22:
  23:   const [saving, setSaving] = useState(false);
  24:   const [error, setError] = useState("");
  25:
  26:   function handleNameChange(value: string) {
  27:     setName(value);
  28:
  29:     if (!slug) {
  30:       setSlug(
  31:         value
  32:           .toLowerCase()
  33:           .trim()
  34:           .replace(/[^a-z0-9]+/g, "-")
  35:           .replace(/^-+|-+$/g, "")
  36:       );
  37:     }
  38:   }
  39:
  40:   async function handleSubmit(
  41:     event: FormEvent<HTMLFormElement>
  42:   ) {
  43:     event.preventDefault();
  44:
  45:     setError("");
  46:
  47:     const cleanName = name.trim();
  48:     const cleanSlug = slug.trim().toLowerCase();
  49:     const order = Number(displayOrder);
  50:
  51:     if (!cleanName) {
  52:       setError("Subcategory name is required.");
  53:       return;
  54:     }
  55:
  56:     if (!cleanSlug) {
  57:       setError("Subcategory slug is required.");
  58:       return;
  59:     }
  60:
  61:     if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
  62:       setError(
  63:         "Slug can contain only lowercase letters, numbers, and hyphens."
  64:       );
  65:       return;
  66:     }
  67:
  68:     if (!Number.isInteger(order) || order < 0) {
  69:       setError(
  70:         "Display order must be a non-negative integer."
  71:       );
  72:       return;
  73:     }
  74:
  75:     setSaving(true);
  76:
  77:     const { error } = await supabase
  78:       .from("subcategories")
  79:       .insert({
  80:         category_id: categoryId,
  81:         name: cleanName,
  82:         slug: cleanSlug,
  83:         description: description.trim() || null,
  84:         display_order: order,
  85:         is_active: isActive,
  86:       });
  87:
  88:     if (error) {
  89:       if (error.code === "23505") {
  90:         setError(
  91:           "A subcategory with this slug already exists in this category."
  92:         );
  93:       } else {
  94:         setError(error.message);
  95:       }
  96:
  97:       setSaving(false);
  98:       return;
  99:     }
 100:
 101:     router.push("/admin/categories");
 102:     router.refresh();
 103:   }
 104:
 105:   return (
 106:     <form
 107:       onSubmit={handleSubmit}
 108:       className="max-w-2xl rounded-lg border bg-white p-6"
 109:     >
 110:       <div className="space-y-5">
 111:         <div>
 112:           <label className="mb-1 block text-sm font-medium">
 113:             Subcategory Name
 114:           </label>
 115:
 116:           <input
 117:             required
 118:             value={name}
 119:             onChange={(event) =>
 120:               handleNameChange(event.target.value)
 121:             }
 122:             placeholder="Embroidered Side Bags"
 123:             className="w-full rounded-md border px-3 py-2"
 124:           />
 125:         </div>
 126:
 127:         <div>
 128:           <label className="mb-1 block text-sm font-medium">
 129:             Slug
 130:           </label>
 131:
 132:           <input
 133:             required
 134:             value={slug}
 135:             onChange={(event) =>
 136:               setSlug(event.target.value.toLowerCase())
 137:             }
 138:             placeholder="embroidered-side-bags"
 139:             className="w-full rounded-md border px-3 py-2"
 140:           />
 141:
 142:           <p className="mt-1 text-xs text-gray-500">
 143:             Must be unique within this category.
 144:           </p>
 145:         </div>
 146:
 147:         <div>
 148:           <label className="mb-1 block text-sm font-medium">
 149:             Description
 150:           </label>
 151:
 152:           <textarea
 153:             rows={4}
 154:             value={description}
 155:             onChange={(event) =>
 156:               setDescription(event.target.value)
 157:             }
 158:             placeholder="Our embroidered side bag collection."
 159:             className="w-full rounded-md border px-3 py-2"
 160:           />
 161:         </div>
 162:
 163:         <div>
 164:           <label className="mb-1 block text-sm font-medium">
 165:             Display Order
 166:           </label>
 167:
 168:           <input
 169:             type="number"
 170:             min="0"
 171:             step="1"
 172:             value={displayOrder}
 173:             onChange={(event) =>
 174:               setDisplayOrder(event.target.value)
 175:             }
 176:             className="w-full rounded-md border px-3 py-2"
 177:           />
 178:
 179:           <p className="mt-1 text-xs text-gray-500">
 180:             Lower numbers appear first.
 181:           </p>
 182:         </div>
 183:
 184:         <label className="flex items-center gap-3">
 185:           <input
 186:             type="checkbox"
 187:             checked={isActive}
 188:             onChange={(event) =>
 189:               setIsActive(event.target.checked)
 190:             }
 191:           />
 192:
 193:           <span className="text-sm font-medium">
 194:             Active
 195:           </span>
 196:         </label>
 197:
 198:         {error && (
 199:           <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
 200:             {error}
 201:           </div>
 202:         )}
 203:
 204:         <div className="flex justify-end gap-3">
 205:           <button
 206:             type="button"
 207:             onClick={() =>
 208:               router.push("/admin/categories")
 209:             }
 210:             className="rounded-md border px-4 py-2 text-sm font-medium"
 211:           >
 212:             Cancel
 213:           </button>
 214:
 215:           <button
 216:             type="submit"
 217:             disabled={saving}
 218:             className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
 219:           >
 220:             {saving ? "Creating..." : "Create Subcategory"}
 221:           </button>
 222:         </div>
 223:       </div>
 224:     </form>
 225:   );
 226: }
```

### `components/categories/subcategories/SubcategoryEditForm.tsx`
- Lines: 409 | Bytes: 10058
```
   1: "use client";
   2:
   3: import { FormEvent, useState } from "react";
   4: import { useRouter } from "next/navigation";
   5: import { createClient } from "@/lib/supabase/client";
   6:
   7: type Subcategory = {
   8:   id: string;
   9:   category_id: string;
  10:   name: string;
  11:   slug: string;
  12:   description: string | null;
  13:   display_order: number;
  14:   is_active: boolean;
  15: };
  16:
  17: type Props = {
  18:   subcategory: Subcategory;
  19: };
  20:
  21: export default function SubcategoryEditForm({
  22:   subcategory,
  23: }: Props) {
  24:   const router = useRouter();
  25:   const supabase = createClient();
  26:
  27:   const [name, setName] = useState(subcategory.name);
  28:   const [slug, setSlug] = useState(subcategory.slug);
  29:   const [description, setDescription] = useState(
  30:     subcategory.description ?? ""
  31:   );
  32:   const [displayOrder, setDisplayOrder] = useState(
  33:     String(subcategory.display_order)
  34:   );
  35:
  36:   const [isActive, setIsActive] = useState(
  37:     Boolean(subcategory.is_active)
  38:   );
  39:
  40:   const [saving, setSaving] = useState(false);
  41:   const [error, setError] = useState("");
  42:   const [success, setSuccess] = useState("");
  43:
  44:   async function handleSubmit(
  45:     event: FormEvent<HTMLFormElement>
  46:   ) {
  47:     event.preventDefault();
  48:
  49:     setError("");
  50:     setSuccess("");
  51:
  52:     const cleanName = name.trim();
  53:     const cleanSlug = slug.trim().toLowerCase();
  54:     const cleanDescription = description.trim();
  55:     const order = Number(displayOrder);
  56:
  57:     // -----------------------------
  58:     // Validation
  59:     // -----------------------------
  60:
  61:     if (!cleanName) {
  62:       setError("Subcategory name is required.");
  63:       return;
  64:     }
  65:
  66:     if (!cleanSlug) {
  67:       setError("Subcategory slug is required.");
  68:       return;
  69:     }
  70:
  71:     if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
  72:       setError(
  73:         "Slug can contain only lowercase letters, numbers, and hyphens."
  74:       );
  75:       return;
  76:     }
  77:
  78:     if (!Number.isInteger(order) || order < 0) {
  79:       setError(
  80:         "Display order must be a non-negative integer."
  81:       );
  82:       return;
  83:     }
  84:
  85:     // -----------------------------
  86:     // Verify authenticated user
  87:     // -----------------------------
  88:
  89:     const {
  90:       data: { user },
  91:       error: userError,
  92:     } = await supabase.auth.getUser();
  93:
  94:     if (userError) {
  95:       console.error(
  96:         "SUBCATEGORY AUTH ERROR:",
  97:         userError
  98:       );
  99:
 100:       setError(
 101:         `Authentication check failed: ${userError.message}`
 102:       );
 103:
 104:       return;
 105:     }
 106:
 107:     if (!user) {
 108:       console.error(
 109:         "SUBCATEGORY UPDATE: No authenticated user."
 110:       );
 111:
 112:       setError(
 113:         "No authenticated Supabase user found. Please log in again."
 114:       );
 115:
 116:       return;
 117:     }
 118:
 119:     console.log(
 120:       "SUBCATEGORY UPDATE USER:",
 121:       user.id
 122:     );
 123:
 124:     console.log(
 125:       "SUBCATEGORY UPDATE EMAIL:",
 126:       user.email
 127:     );
 128:
 129:     // -----------------------------
 130:     // Exact update payload
 131:     // -----------------------------
 132:
 133:     const updatePayload = {
 134:       name: cleanName,
 135:       slug: cleanSlug,
 136:       description: cleanDescription || null,
 137:       display_order: order,
 138:       is_active: isActive,
 139:       updated_at: new Date().toISOString(),
 140:     };
 141:
 142:     console.log(
 143:       "SUBCATEGORY UPDATE PAYLOAD:",
 144:       {
 145:         id: subcategory.id,
 146:         ...updatePayload,
 147:       }
 148:     );
 149:
 150:     setSaving(true);
 151:
 152:     // -----------------------------
 153:     // Update database
 154:     //
 155:     // IMPORTANT:
 156:     // Do NOT use .select() here.
 157:     //
 158:     // The public SELECT policy only allows
 159:     // rows where is_active = true.
 160:     //
 161:     // If we deactivate the row, asking
 162:     // Supabase to return that row through
 163:     // SELECT would trigger the SELECT RLS
 164:     // policy and produce a 42501 error.
 165:     // -----------------------------
 166:
 167:     const { error } = await supabase
 168:       .from("subcategories")
 169:       .update(updatePayload)
 170:       .eq("id", subcategory.id);
 171:
 172:     // -----------------------------
 173:     // Handle database error
 174:     // -----------------------------
 175:
 176:     if (error) {
 177:       console.error(
 178:         "SUBCATEGORY UPDATE ERROR:",
 179:         error
 180:       );
 181:
 182:       if (error.code === "23505") {
 183:         setError(
 184:           "A subcategory with this slug already exists in this category."
 185:         );
 186:       } else if (error.code === "42501") {
 187:         setError(
 188:           "You do not have permission to update this subcategory."
 189:         );
 190:       } else {
 191:         setError(error.message);
 192:       }
 193:
 194:       setSaving(false);
 195:       return;
 196:     }
 197:
 198:     // -----------------------------
 199:     // Update succeeded
 200:     // -----------------------------
 201:
 202:     console.log(
 203:       "SUBCATEGORY UPDATE SUCCESS:",
 204:       {
 205:         id: subcategory.id,
 206:         ...updatePayload,
 207:       }
 208:     );
 209:
 210:     setSaving(false);
 211:
 212:     setSuccess(
 213:       isActive
 214:         ? "Subcategory activated successfully."
 215:         : "Subcategory deactivated successfully."
 216:     );
 217:
 218:     // Refresh server-rendered category data.
 219:     router.refresh();
 220:   }
 221:
 222:   return (
 223:     <form
 224:       onSubmit={handleSubmit}
 225:       className="max-w-2xl rounded-lg border bg-white p-6"
 226:     >
 227:       <div className="space-y-5">
 228:
 229:         {/* Name */}
 230:         <div>
 231:           <label
 232:             htmlFor="subcategory-name"
 233:             className="mb-1 block text-sm font-medium"
 234:           >
 235:             Subcategory Name
 236:           </label>
 237:
 238:           <input
 239:             id="subcategory-name"
 240:             type="text"
 241:             required
 242:             value={name}
 243:             onChange={(event) =>
 244:               setName(event.target.value)
 245:             }
 246:             className="w-full rounded-md border px-3 py-2"
 247:           />
 248:         </div>
 249:
 250:         {/* Slug */}
 251:         <div>
 252:           <label
 253:             htmlFor="subcategory-slug"
 254:             className="mb-1 block text-sm font-medium"
 255:           >
 256:             Slug
 257:           </label>
 258:
 259:           <input
 260:             id="subcategory-slug"
 261:             type="text"
 262:             required
 263:             value={slug}
 264:             onChange={(event) =>
 265:               setSlug(
 266:                 event.target.value
 267:                   .toLowerCase()
 268:                   .replace(/\s+/g, "-")
 269:               )
 270:             }
 271:             className="w-full rounded-md border px-3 py-2"
 272:           />
 273:
 274:           <p className="mt-1 text-xs text-gray-500">
 275:             Must be unique within this category.
 276:           </p>
 277:         </div>
 278:
 279:         {/* Description */}
 280:         <div>
 281:           <label
 282:             htmlFor="subcategory-description"
 283:             className="mb-1 block text-sm font-medium"
 284:           >
 285:             Description
 286:           </label>
 287:
 288:           <textarea
 289:             id="subcategory-description"
 290:             rows={4}
 291:             value={description}
 292:             onChange={(event) =>
 293:               setDescription(event.target.value)
 294:             }
 295:             className="w-full rounded-md border px-3 py-2"
 296:           />
 297:         </div>
 298:
 299:         {/* Display Order */}
 300:         <div>
 301:           <label
 302:             htmlFor="subcategory-order"
 303:             className="mb-1 block text-sm font-medium"
 304:           >
 305:             Display Order
 306:           </label>
 307:
 308:           <input
 309:             id="subcategory-order"
 310:             type="number"
 311:             min="0"
 312:             step="1"
 313:             value={displayOrder}
 314:             onChange={(event) =>
 315:               setDisplayOrder(event.target.value)
 316:             }
 317:             className="w-full rounded-md border px-3 py-2"
 318:           />
 319:
 320:           <p className="mt-1 text-xs text-gray-500">
 321:             Lower numbers appear first.
 322:           </p>
 323:         </div>
 324:
 325:         {/* Active */}
 326:         <div className="rounded-md border p-4">
 327:           <label className="flex cursor-pointer items-center gap-3">
 328:             <input
 329:               id="subcategory-active"
 330:               type="checkbox"
 331:               checked={isActive}
 332:               onChange={(event) => {
 333:                 const checked =
 334:                   event.target.checked;
 335:
 336:                 console.log(
 337:                   "SUBCATEGORY ACTIVE CHECKBOX:",
 338:                   checked
 339:                 );
 340:
 341:                 setIsActive(checked);
 342:               }}
 343:               className="h-4 w-4"
 344:             />
 345:
 346:             <span className="text-sm font-medium">
 347:               Active
 348:             </span>
 349:           </label>
 350:
 351:           <p className="mt-1 text-xs text-gray-500">
 352:             Inactive subcategories will not appear in
 353:             public active-subcategory queries.
 354:           </p>
 355:
 356:           <p className="mt-2 text-xs">
 357:             Current value:{" "}
 358:             <span className="font-semibold">
 359:               {isActive
 360:                 ? "Active"
 361:                 : "Inactive"}
 362:             </span>
 363:           </p>
 364:         </div>
 365:
 366:         {/* Error */}
 367:         {error && (
 368:           <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
 369:             {error}
 370:           </div>
 371:         )}
 372:
 373:         {/* Success */}
 374:         {success && (
 375:           <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
 376:             {success}
 377:           </div>
 378:         )}
 379:
 380:         {/* Actions */}
 381:         <div className="flex justify-end gap-3">
 382:           <button
 383:             type="button"
 384:             disabled={saving}
 385:             onClick={() =>
 386:               router.push(
 387:                 `/admin/categories/${subcategory.category_id}`
 388:               )
 389:             }
 390:             className="rounded-md border px-4 py-2 text-sm font-medium disabled:opacity-50"
 391:           >
 392:             Back
 393:           </button>
 394:
 395:           <button
 396:             type="submit"
 397:             disabled={saving}
 398:             className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
 399:           >
 400:             {saving
 401:               ? "Saving..."
 402:               : "Save Changes"}
 403:           </button>
 404:         </div>
 405:
 406:       </div>
 407:     </form>
 408:   );
 409: }
```

### `components/media/MediaUploader.tsx`
- Lines: 273 | Bytes: 7138
```
   1: "use client";
   2:
   3: import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";
   4:
   5: import { useRef, useState } from "react";
   6: import { createClient } from "@/lib/supabase/client";
   7: import { useRouter } from "next/navigation";
   8:
   9: const MAX_SOURCE_IMAGE_SIZE = 25 * 1024 * 1024;
  10: const MAX_VIDEO_SIZE = 100 * 1024 * 1024;
  11:
  12: const IMAGE_TYPES = [
  13:   "image/jpeg",
  14:   "image/png",
  15:   "image/webp",
  16:   "image/gif",
  17: ];
  18:
  19: const VIDEO_TYPES = [
  20:   "video/mp4",
  21:   "video/webm",
  22:   "video/quicktime",
  23: ];
  24:
  25: export default function MediaUploader() {
  26:   const router = useRouter();
  27:   const fileRef = useRef<HTMLInputElement>(null);
  28:   const supabase = createClient();
  29:
  30:   const [title, setTitle] = useState("");
  31:   const [altText, setAltText] = useState("");
  32:   const [file, setFile] = useState<File | null>(null);
  33:   const [isUploading, setIsUploading] = useState(false);
  34:   const [message, setMessage] = useState("");
  35:
  36:   function handleFileChange(selected: File | undefined) {
  37:     if (!selected) return;
  38:
  39:     const isImage = IMAGE_TYPES.includes(selected.type);
  40:     const isVideo = VIDEO_TYPES.includes(selected.type);
  41:
  42:     if (!isImage && !isVideo) {
  43:       setMessage("Unsupported file type.");
  44:       return;
  45:     }
  46:
  47:     const maxSize = isImage ? MAX_SOURCE_IMAGE_SIZE : MAX_VIDEO_SIZE;
  48:
  49:     if (selected.size > maxSize) {
  50:       setMessage(
  51:         isImage
  52:           ? "Source images must be 25MB or smaller; optimized uploads must be 5MB or smaller."
  53:           : "Videos must be 100MB or smaller."
  54:       );
  55:       return;
  56:     }
  57:
  58:     setFile(selected);
  59:     setMessage("");
  60:   }
  61:
  62:   async function handleUpload() {
  63:     if (!file) {
  64:       setMessage("Please select a file.");
  65:       return;
  66:     }
  67:
  68:     if (!title.trim()) {
  69:       setMessage("Please enter a title.");
  70:       return;
  71:     }
  72:
  73:     setIsUploading(true);
  74:     setMessage("");
  75:
  76:     try {
  77:       const mediaType = file.type.startsWith("video/")
  78:         ? "video"
  79:         : "image";
  80:
  81:       const uploadFile = mediaType === "image"
  82:         ? await prepareImageForUpload(file, "content")
  83:         : file;
  84:
  85:       const extension = uploadFile.name.split(".").pop()?.toLowerCase() || "bin";
  86:
  87:       const safeName =
  88:         uploadFile.name
  89:           .replace(/\.[^/.]+$/, "")
  90:           .replace(/[^a-zA-Z0-9-_]/g, "-")
  91:           .slice(0, 80) || "media";
  92:
  93:       const path = `homepage/${mediaType}/${Date.now()}-${safeName}.${extension}`;
  94:
  95:       const { error: uploadError } = await supabase.storage
  96:         .from("storefront-media")
  97:         .upload(path, uploadFile, {
  98:           cacheControl: "3600",
  99:           upsert: false,
 100:           contentType: uploadFile.type,
 101:         });
 102:
 103:       if (uploadError) {
 104:         throw new Error(uploadError.message);
 105:       }
 106:
 107:       const { data: publicUrlData } = supabase.storage
 108:         .from("storefront-media")
 109:         .getPublicUrl(path);
 110:
 111:       const fileUrl = publicUrlData.publicUrl;
 112:
 113:       const { error: insertError } = await supabase
 114:         .from("storefront_media")
 115:         .insert({
 116:           media_type: mediaType,
 117:           title: title.trim(),
 118:           file_url: fileUrl,
 119:           alt_text: altText.trim() || null,
 120:           mime_type: uploadFile.type,
 121:           file_size: uploadFile.size,
 122:           is_active: true,
 123:         });
 124:
 125:       if (insertError) {
 126:         await supabase.storage
 127:           .from("storefront-media")
 128:           .remove([path]);
 129:
 130:         throw new Error(insertError.message);
 131:       }
 132:
 133:       setTitle("");
 134:       setAltText("");
 135:       setFile(null);
 136:
 137:       if (fileRef.current) {
 138:         fileRef.current.value = "";
 139:       }
 140:
 141:       setMessage("Media uploaded successfully.");
 142:       router.refresh();
 143:     } catch (error) {
 144:       setMessage(
 145:         error instanceof Error
 146:           ? error.message
 147:           : "Failed to upload media."
 148:       );
 149:     } finally {
 150:       setIsUploading(false);
 151:     }
 152:   }
 153:
 154:   return (
 155:     <div
 156:       style={{
 157:         border: "1px solid #e5e7eb",
 158:         borderRadius: 12,
 159:         padding: 24,
 160:         marginBottom: 32,
 161:       }}
 162:     >
 163:       <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>
 164:         Upload Media
 165:       </h2>
 166:
 167:       <div style={{ display: "grid", gap: 16 }}>
 168:         <label>
 169:           <div style={{ fontWeight: 500, marginBottom: 6 }}>Title</div>
 170:           <input
 171:             value={title}
 172:             onChange={(e) => setTitle(e.target.value)}
 173:             placeholder="Homepage advertising video"
 174:             style={{
 175:               width: "100%",
 176:               padding: "10px 12px",
 177:               border: "1px solid #d1d5db",
 178:               borderRadius: 8,
 179:             }}
 180:           />
 181:         </label>
 182:
 183:         <label>
 184:           <div style={{ fontWeight: 500, marginBottom: 6 }}>
 185:             Alt text
 186:           </div>
 187:           <input
 188:             value={altText}
 189:             onChange={(e) => setAltText(e.target.value)}
 190:             placeholder="Describe the image"
 191:             style={{
 192:               width: "100%",
 193:               padding: "10px 12px",
 194:               border: "1px solid #d1d5db",
 195:               borderRadius: 8,
 196:             }}
 197:           />
 198:         </label>
 199:
 200:         <label>
 201:           <div style={{ fontWeight: 500, marginBottom: 6 }}>
 202:             Image or Video
 203:           </div>
 204:
 205:           <input
 206:             ref={fileRef}
 207:             type="file"
 208:             accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
 209:             onChange={(e) => handleFileChange(e.target.files?.[0])}
 210:           />
 211:
 212:           <div
 213:             style={{
 214:               marginTop: 8,
 215:               fontSize: 13,
 216:               color: "#6b7280",
 217:             }}
 218:           >
 219:             Images: JPG, PNG, WebP, GIF up to 5MB.
 220:             <br />
 221:             Videos: MP4, WebM, MOV up to 100MB.
 222:           </div>
 223:         </label>
 224:
 225:         {file && (
 226:           <div
 227:             style={{
 228:               padding: 12,
 229:               background: "#f9fafb",
 230:               borderRadius: 8,
 231:               fontSize: 14,
 232:             }}
 233:           >
 234:             <strong>Selected:</strong> {file.name}
 235:             <br />
 236:             {(file.size / (1024 * 1024)).toFixed(2)} MB
 237:           </div>
 238:         )}
 239:
 240:         <button
 241:           type="button"
 242:           onClick={handleUpload}
 243:           disabled={isUploading}
 244:           style={{
 245:             padding: "11px 18px",
 246:             borderRadius: 8,
 247:             border: 0,
 248:             cursor: isUploading ? "not-allowed" : "pointer",
 249:             background: "#111827",
 250:             color: "white",
 251:             fontWeight: 600,
 252:             opacity: isUploading ? 0.6 : 1,
 253:           }}
 254:         >
 255:           {isUploading ? "Uploading..." : "Upload Media"}
 256:         </button>
 257:
 258:         {message && (
 259:           <div
 260:             style={{
 261:               fontSize: 14,
 262:               color: message.includes("successfully")
 263:                 ? "#166534"
 264:                 : "#b91c1c",
 265:             }}
 266:           >
 267:             {message}
 268:           </div>
 269:         )}
 270:       </div>
 271:     </div>
 272:   );
 273: }
```

### `components/inventory/InventoryAdjustmentForm.tsx`
- Lines: 170 | Bytes: 4148
```
   1: "use client";
   2:
   3: import { FormEvent, useState } from "react";
   4: import { useRouter } from "next/navigation";
   5: import { createClient } from "@/lib/supabase/client";
   6:
   7: type Props = {
   8:   productId: string;
   9:   currentQuantity: number;
  10: };
  11:
  12: export default function InventoryAdjustmentForm({
  13:   productId,
  14:   currentQuantity,
  15: }: Props) {
  16:   const router = useRouter();
  17:   const supabase = createClient();
  18:
  19:   const [change, setChange] = useState("");
  20:   const [reason, setReason] = useState("");
  21:
  22:   const [saving, setSaving] = useState(false);
  23:   const [error, setError] = useState("");
  24:
  25:   const numericChange = Number(change);
  26:
  27:   const newQuantity =
  28:     change === ""
  29:       ? currentQuantity
  30:       : currentQuantity + numericChange;
  31:
  32:   async function handleSubmit(
  33:     event: FormEvent<HTMLFormElement>
  34:   ) {
  35:     event.preventDefault();
  36:
  37:     setError("");
  38:
  39:     if (!change || numericChange === 0) {
  40:       setError("Enter a non-zero stock adjustment.");
  41:       return;
  42:     }
  43:
  44:     if (!reason.trim()) {
  45:       setError("Please provide a reason for the adjustment.");
  46:       return;
  47:     }
  48:
  49:     if (newQuantity < 0) {
  50:       setError(
  51:         "Stock cannot become negative."
  52:       );
  53:       return;
  54:     }
  55:
  56:     setSaving(true);
  57:
  58:     const { error } = await supabase.rpc(
  59:       "adjust_inventory",
  60:       {
  61:         p_product_id: productId,
  62:         p_quantity_change: numericChange,
  63:         p_reason: reason.trim(),
  64:       }
  65:     );
  66:
  67:     if (error) {
  68:       setError(error.message);
  69:       setSaving(false);
  70:       return;
  71:     }
  72:
  73:     setChange("");
  74:     setReason("");
  75:     setSaving(false);
  76:
  77:     router.refresh();
  78:   }
  79:
  80:   return (
  81:     <section className="rounded-lg border bg-white p-6">
  82:       <h3 className="font-semibold">
  83:         Adjust Stock
  84:       </h3>
  85:
  86:       <p className="mt-1 text-sm text-gray-500">
  87:         Add or remove inventory. Every adjustment is
  88:         recorded in the stock history.
  89:       </p>
  90:
  91:       <form
  92:         onSubmit={handleSubmit}
  93:         className="mt-6"
  94:       >
  95:         <div className="grid gap-5 md:grid-cols-3">
  96:           <div>
  97:             <label className="mb-1 block text-sm font-medium">
  98:               Current stock
  99:             </label>
 100:
 101:             <div className="rounded-md border bg-gray-50 px-3 py-2">
 102:               {currentQuantity}
 103:             </div>
 104:           </div>
 105:
 106:           <div>
 107:             <label className="mb-1 block text-sm font-medium">
 108:               Adjustment
 109:             </label>
 110:
 111:             <input
 112:               type="number"
 113:               step="1"
 114:               value={change}
 115:               onChange={(event) =>
 116:                 setChange(event.target.value)
 117:               }
 118:               placeholder="+20 or -5"
 119:               className="w-full rounded-md border px-3 py-2"
 120:             />
 121:           </div>
 122:
 123:           <div>
 124:             <label className="mb-1 block text-sm font-medium">
 125:               New stock
 126:             </label>
 127:
 128:             <div className="rounded-md border bg-gray-50 px-3 py-2">
 129:               {newQuantity}
 130:             </div>
 131:           </div>
 132:         </div>
 133:
 134:         <div className="mt-5">
 135:           <label className="mb-1 block text-sm font-medium">
 136:             Reason
 137:           </label>
 138:
 139:           <input
 140:             required
 141:             value={reason}
 142:             onChange={(event) =>
 143:               setReason(event.target.value)
 144:             }
 145:             placeholder="New stock received"
 146:             className="w-full rounded-md border px-3 py-2"
 147:           />
 148:         </div>
 149:
 150:         {error && (
 151:           <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
 152:             {error}
 153:           </div>
 154:         )}
 155:
 156:         <div className="mt-5 flex justify-end">
 157:           <button
 158:             type="submit"
 159:             disabled={saving}
 160:             className="rounded-md bg-black px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
 161:           >
 162:             {saving
 163:               ? "Saving..."
 164:               : "Save Adjustment"}
 165:           </button>
 166:         </div>
 167:       </form>
 168:     </section>
 169:   );
 170: }
```

### `lib/admin/inventory/queries.ts`
- Lines: 113 | Bytes: 2400
```
   1: import { createClient } from "@/lib/supabase/server";
   2:
   3: export async function getAdminInventory() {
   4:   const supabase = await createClient();
   5:
   6:   const { data, error } = await supabase
   7:     .from("inventory")
   8:     .select(`
   9:       id,
  10:       product_id,
  11:       quantity,
  12:       reserved_quantity,
  13:       low_stock_threshold,
  14:       updated_at,
  15:       products (
  16:         id,
  17:         name,
  18:         sku,
  19:         is_active
  20:       )
  21:     `)
  22:     .order("updated_at", { ascending: false });
  23:
  24:   if (error) {
  25:     throw new Error(
  26:       `Failed to load inventory: ${error.message}`
  27:     );
  28:   }
  29:
  30:   return (data ?? []).map((item) => {
  31:     const availableStock =
  32:       item.quantity - item.reserved_quantity;
  33:
  34:     const product = Array.isArray(item.products)
  35:       ? item.products[0]
  36:       : item.products;
  37:
  38:     return {
  39:       id: item.id,
  40:       product_id: item.product_id,
  41:       quantity: item.quantity,
  42:       reserved_quantity: item.reserved_quantity,
  43:       low_stock_threshold: item.low_stock_threshold,
  44:       available_stock: availableStock,
  45:       updated_at: item.updated_at,
  46:       product,
  47:       is_low_stock:
  48:         availableStock <= item.low_stock_threshold,
  49:     };
  50:   });
  51: }
  52:
  53: export async function getInventoryProduct(
  54:   productId: string
  55: ) {
  56:   const supabase = await createClient();
  57:
  58:   const { data, error } = await supabase
  59:     .from("inventory")
  60:     .select(`
  61:       id,
  62:       product_id,
  63:       quantity,
  64:       reserved_quantity,
  65:       low_stock_threshold,
  66:       updated_at,
  67:       products (
  68:         id,
  69:         name,
  70:         sku,
  71:         is_active
  72:       )
  73:     `)
  74:     .eq("product_id", productId)
  75:     .maybeSingle();
  76:
  77:   if (error) {
  78:     throw new Error(
  79:       `Failed to load inventory product: ${error.message}`
  80:     );
  81:   }
  82:
  83:   return data;
  84: }
  85:
  86: export async function getInventoryHistory(
  87:   productId: string
  88: ) {
  89:   const supabase = await createClient();
  90:
  91:   const { data, error } = await supabase
  92:     .from("inventory_adjustments")
  93:     .select(`
  94:       id,
  95:       product_id,
  96:       quantity_change,
  97:       quantity_before,
  98:       quantity_after,
  99:       reason,
 100:       created_by,
 101:       created_at
 102:     `)
 103:     .eq("product_id", productId)
 104:     .order("created_at", { ascending: false });
 105:
 106:   if (error) {
 107:     throw new Error(
 108:       `Failed to load inventory history: ${error.message}`
 109:     );
 110:   }
 111:
 112:   return data ?? [];
 113: }
```

### `lib/admin/products/queries.ts`
- Lines: 195 | Bytes: 4326
```
   1: import { createClient } from "@/lib/supabase/server";
   2:
   3: type AdminProductFilters = {
   4:   search?: string;
   5:   categoryId?: string;
   6:   subcategoryId?: string;
   7: };
   8:
   9: export async function getAdminProducts(
  10:   filters: AdminProductFilters = {},
  11: ) {
  12:   const supabase = await createClient();
  13:
  14:   let query = supabase
  15:     .from("products")
  16:     .select(`
  17:       id,
  18:       category_id,
  19:       subcategory_id,
  20:       name,
  21:       slug,
  22:       short_description,
  23:       description,
  24:       price,
  25:       compare_at_price,
  26:       sku,
  27:       is_active,
  28:       created_at,
  29:       updated_at,
  30:       inventory (
  31:         quantity,
  32:         reserved_quantity
  33:       )
  34:     `);
  35:
  36:   const search = filters.search?.trim();
  37:
  38:   if (search) {
  39:     const safeSearch = search
  40:       .replace(/[\\%_]/g, (value) => `\\${value}`)
  41:       .replace(/,/g, "\\,");
  42:
  43:     query = query.or(
  44:       `name.ilike.%${safeSearch}%,sku.ilike.%${safeSearch}%`,
  45:     );
  46:   }
  47:
  48:   if (filters.categoryId) {
  49:     query = query.eq("category_id", filters.categoryId);
  50:   }
  51:
  52:   if (filters.subcategoryId) {
  53:     query = query.eq("subcategory_id", filters.subcategoryId);
  54:   }
  55:
  56:   const { data, error } = await query.order("created_at", {
  57:     ascending: false,
  58:   });
  59:
  60:   if (error) {
  61:     throw new Error(`Failed to load products: ${error.message}`);
  62:   }
  63:
  64:   return data ?? [];
  65: }
  66:
  67: export async function getAdminCategories() {
  68:   const supabase = await createClient();
  69:
  70:   const { data, error } = await supabase
  71:     .from("categories")
  72:     .select("id, name, slug, is_active")
  73:     .order("name");
  74:
  75:   if (error) {
  76:     throw new Error(`Failed to load categories: ${error.message}`);
  77:   }
  78:
  79:   return data ?? [];
  80: }
  81:
  82: export async function getAdminSubcategories() {
  83:   const supabase = await createClient();
  84:
  85:   const { data, error } = await supabase
  86:     .from("subcategories")
  87:     .select(
  88:       "id, category_id, name, slug, is_active, display_order"
  89:     )
  90:     .order("display_order")
  91:     .order("name");
  92:
  93:   if (error) {
  94:     throw new Error(
  95:       `Failed to load subcategories: ${error.message}`
  96:     );
  97:   }
  98:
  99:   return data ?? [];
 100: }
 101:
 102: export async function getAdminProduct(id: string) {
 103:   const supabase = await createClient();
 104:
 105:   const { data, error } = await supabase
 106:     .from("products")
 107:     .select(`
 108:       id,
 109:       category_id,
 110:       subcategory_id,
 111:       name,
 112:       slug,
 113:       short_description,
 114:       description,
 115:       price,
 116:       compare_at_price,
 117:       sku,
 118:       is_active,
 119:       minimum_order_quantity,
 120:       inventory (
 121:         quantity,
 122:         reserved_quantity
 123:       ),
 124:       product_images (
 125:         id,
 126:         image_url,
 127:         alt_text,
 128:         display_order,
 129:         created_at
 130:       )
 131:     `)
 132:     .eq("id", id)
 133:     .maybeSingle();
 134:
 135:   if (error) {
 136:     throw new Error(`Failed to load product: ${error.message}`);
 137:   }
 138:
 139:   return data;
 140: }
 141:
 142: export async function getAdminProductSuggestions(searchTerm: string) {
 143:   const supabase = await createClient();
 144:   const search = searchTerm.trim();
 145:
 146:   if (search.length < 2 || search.length > 100) {
 147:     return [];
 148:   }
 149:
 150:   const safeSearch = search
 151:     .replace(/[\\%_]/g, (value) => `\\${value}`)
 152:     .replace(/,/g, "\\,");
 153:
 154:   const { data, error } = await supabase
 155:     .from("products")
 156:     .select("id, name, sku")
 157:     .or(`name.ilike.%${safeSearch}%,sku.ilike.%${safeSearch}%`)
 158:     .order("created_at", { ascending: false })
 159:     .limit(8);
 160:
 161:   if (error) {
 162:     throw new Error(`Failed to load product suggestions: ${error.message}`);
 163:   }
 164:
 165:   return data ?? [];
 166: }
 167:
 168: export async function getAdminProductCatalogCountRows() {
 169:   const supabase = await createClient();
 170:   const pageSize = 1000;
 171:   const rows: {
 172:     id: string;
 173:     category_id: string | null;
 174:     subcategory_id: string | null;
 175:   }[] = [];
 176:
 177:   for (let offset = 0; ; offset += pageSize) {
 178:     const { data, error } = await supabase
 179:       .from("products")
 180:       .select("id, category_id, subcategory_id")
 181:       .order("id", { ascending: true })
 182:       .range(offset, offset + pageSize - 1);
 183:
 184:     if (error) {
 185:       throw new Error(`Failed to load product catalog counts: ${error.message}`);
 186:     }
 187:
 188:     const batch = data ?? [];
 189:     rows.push(...batch);
 190:
 191:     if (batch.length < pageSize) break;
 192:   }
 193:
 194:   return rows;
 195: }
```

### `lib/admin/product-ordering/queries.ts`
- Lines: 119 | Bytes: 3476
```
   1: import { createClient } from "@/lib/supabase/server";
   2:
   3: export const MERCHANDISING_KEY = "homepage_merchandising";
   4:
   5: export type MerchandisingConfig = {
   6:   collectionCards: Array<{
   7:     slot: number;
   8:     collection_type: "category" | "subcategory";
   9:     category_id: string | null;
  10:     subcategory_id: string | null;
  11:     heading: string;
  12:     subheading: string;
  13:     font_family: "serif" | "sans" | "mono";
  14:     font_size: "small" | "medium" | "large" | "xlarge";
  15:     font_style: "normal" | "italic";
  16:     font_weight: "400" | "500" | "600" | "700";
  17:     text_color: string;
  18:     background_color: string;
  19:   }>;
  20:   newArrivals: string[];
  21: };
  22:
  23: export const defaultMerchandisingConfig: MerchandisingConfig = {
  24:   collectionCards: [1, 2, 3, 4, 5, 6].map((slot) => ({
  25:     slot,
  26:     collection_type: "category",
  27:     category_id: null,
  28:     subcategory_id: null,
  29:     heading: "",
  30:     subheading: "",
  31:     font_family: "serif",
  32:     font_size: "large",
  33:     font_style: "normal",
  34:     font_weight: "600",
  35:     text_color: "#111111",
  36:     background_color: "#F3F0E7",
  37:   })),
  38:   newArrivals: [],
  39: };
  40:
  41: export async function getProductOrderingData() {
  42:   const supabase = await createClient();
  43:
  44:   const [productsResult, categoriesResult, subcategoriesResult, configResult] =
  45:     await Promise.all([
  46:       supabase
  47:         .from("products")
  48:         .select(`
  49:           id,
  50:           name,
  51:           slug,
  52:           sku,
  53:           category_id,
  54:           subcategory_id,
  55:           is_active,
  56:           display_order,
  57:           product_images (
  58:             image_url,
  59:             alt_text,
  60:             display_order
  61:           )
  62:         `)
  63:         .eq("is_active", true)
  64:         .order("display_order", { ascending: true })
  65:         .order("created_at", { ascending: false }),
  66:
  67:       supabase
  68:         .from("categories")
  69:         .select("id, name, slug, is_active")
  70:         .eq("is_active", true)
  71:         .order("name", { ascending: true }),
  72:
  73:       supabase
  74:         .from("subcategories")
  75:         .select("id, category_id, name, slug, is_active")
  76:         .eq("is_active", true)
  77:         .order("name", { ascending: true }),
  78:
  79:       supabase
  80:         .from("homepage_sections")
  81:         .select("id, description")
  82:         .eq("section_key", MERCHANDISING_KEY)
  83:         .maybeSingle(),
  84:     ]);
  85:
  86:   if (productsResult.error) throw new Error(productsResult.error.message);
  87:   if (categoriesResult.error) throw new Error(categoriesResult.error.message);
  88:   if (subcategoriesResult.error) {
  89:     throw new Error(subcategoriesResult.error.message);
  90:   }
  91:   if (configResult.error) throw new Error(configResult.error.message);
  92:
  93:   let config = defaultMerchandisingConfig;
  94:
  95:   if (configResult.data?.description) {
  96:     try {
  97:       const parsed = JSON.parse(configResult.data.description);
  98:       config = {
  99:         collectionCards: Array.isArray(parsed.collectionCards)
 100:           ? parsed.collectionCards
 101:           : defaultMerchandisingConfig.collectionCards,
 102:         newArrivals: Array.isArray(parsed.newArrivals)
 103:           ? parsed.newArrivals.filter(
 104:               (id: unknown): id is string => typeof id === "string"
 105:             )
 106:           : [],
 107:       };
 108:     } catch {
 109:       // Keep defaults when legacy/invalid config is encountered.
 110:     }
 111:   }
 112:
 113:   return {
 114:     products: productsResult.data ?? [],
 115:     categories: categoriesResult.data ?? [],
 116:     subcategories: subcategoriesResult.data ?? [],
 117:     config,
 118:   };
 119: }
```

### `lib/admin/categories/queries.ts`
- Lines: 107 | Bytes: 2075
```
   1: import { createClient } from "@/lib/supabase/server";
   2:
   3: export async function getAdminCategories() {
   4:   const supabase = await createClient();
   5:
   6:   const { data, error } = await supabase
   7:     .from("categories")
   8:     .select(`
   9:       id,
  10:       name,
  11:       slug,
  12:       description,
  13:       is_active,
  14:       created_at,
  15:       updated_at
  16:     `)
  17:     .order("name", { ascending: true });
  18:
  19:   if (error) {
  20:     throw new Error(
  21:       `Failed to load categories: ${error.message}`
  22:     );
  23:   }
  24:
  25:   return data ?? [];
  26: }
  27:
  28: export async function getAdminCategory(id: string) {
  29:   const supabase = await createClient();
  30:
  31:   const { data, error } = await supabase
  32:     .from("categories")
  33:     .select(`
  34:       id,
  35:       name,
  36:       slug,
  37:       description,
  38:       is_active,
  39:       created_at,
  40:       updated_at
  41:     `)
  42:     .eq("id", id)
  43:     .maybeSingle();
  44:
  45:   if (error) {
  46:     throw new Error(
  47:       `Failed to load category: ${error.message}`
  48:     );
  49:   }
  50:
  51:   return data;
  52: }
  53:
  54: export async function getAdminSubcategories() {
  55:   const supabase = await createClient();
  56:
  57:   const { data, error } = await supabase
  58:     .from("subcategories")
  59:     .select(`
  60:       id,
  61:       category_id,
  62:       name,
  63:       slug,
  64:       description,
  65:       display_order,
  66:       is_active,
  67:       created_at,
  68:       updated_at
  69:     `)
  70:     .order("display_order", { ascending: true })
  71:     .order("name", { ascending: true });
  72:
  73:   if (error) {
  74:     throw new Error(
  75:       `Failed to load subcategories: ${error.message}`
  76:     );
  77:   }
  78:
  79:   return data ?? [];
  80: }
  81: export async function getAdminSubcategory(id: string) {
  82:   const supabase = await createClient();
  83:
  84:   const { data, error } = await supabase
  85:     .from("subcategories")
  86:     .select(`
  87:       id,
  88:       category_id,
  89:       name,
  90:       slug,
  91:       description,
  92:       display_order,
  93:       is_active,
  94:       created_at,
  95:       updated_at
  96:     `)
  97:     .eq("id", id)
  98:     .maybeSingle();
  99:
 100:   if (error) {
 101:     throw new Error(
 102:       `Failed to load subcategory: ${error.message}`
 103:     );
 104:   }
 105:
 106:   return data;
 107: }
```

### `lib/admin/auth.ts`
- Lines: 24 | Bytes: 459
```
   1: import { createClient } from "@/lib/supabase/server";
   2:
   3: export async function getAdminUser() {
   4:   const supabase = await createClient();
   5:
   6:   const {
   7:     data: { user },
   8:     error: userError,
   9:   } = await supabase.auth.getUser();
  10:
  11:   if (userError || !user) {
  12:     return null;
  13:   }
  14:
  15:   const { data: isAdmin, error: adminError } = await supabase.rpc(
  16:     "is_admin"
  17:   );
  18:
  19:   if (adminError || !isAdmin) {
  20:     return null;
  21:   }
  22:
  23:   return user;
  24: }
```

### `lib/supabase/server.ts`
- Lines: 27 | Bytes: 727
```
   1: import { createServerClient } from "@supabase/ssr";
   2: import { cookies } from "next/headers";
   3:
   4: export async function createClient() {
   5:   const cookieStore = await cookies();
   6:
   7:   return createServerClient(
   8:     process.env.NEXT_PUBLIC_SUPABASE_URL!,
   9:     process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  10:     {
  11:       cookies: {
  12:         getAll() {
  13:           return cookieStore.getAll();
  14:         },
  15:         setAll(cookiesToSet) {
  16:           try {
  17:             cookiesToSet.forEach(({ name, value, options }) => {
  18:               cookieStore.set(name, value, options);
  19:             });
  20:           } catch {
  21:             // Server Components cannot always modify cookies.
  22:           }
  23:         },
  24:       },
  25:     }
  26:   );
  27: }
```

### `lib/supabase/client.ts`
- Lines: 8 | Bytes: 229
```
   1: import { createBrowserClient } from "@supabase/ssr";
   2:
   3: export function createClient() {
   4:   return createBrowserClient(
   5:     process.env.NEXT_PUBLIC_SUPABASE_URL!,
   6:     process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
   7:   );
   8: }
```

### `lib/utils/prepare-image-for-upload.ts`
- Lines: 155 | Bytes: 4326
```
   1: export type ImageOptimizationProfile =
   2:   | "banner"
   3:   | "navigation"
   4:   | "category"
   5:   | "product"
   6:   | "content";
   7:
   8: const MAX_SOURCE_BYTES = 25 * 1024 * 1024;
   9: const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
  10:
  11: const DIMENSIONS: Record<
  12:   ImageOptimizationProfile,
  13:   { width: number; height: number }
  14: > = {
  15:   banner: { width: 1920, height: 1200 },
  16:   navigation: { width: 640, height: 640 },
  17:   category: { width: 1024, height: 1024 },
  18:   product: { width: 1600, height: 1600 },
  19:   content: { width: 1600, height: 1600 },
  20: };
  21:
  22: function requireUploadableOriginal(file: File): File {
  23:   if (file.size > MAX_UPLOAD_BYTES) {
  24:     throw new Error(
  25:       `${file.name} could not be optimized below 5 MB. Please choose a smaller image.`,
  26:     );
  27:   }
  28:
  29:   return file;
  30: }
  31:
  32: function containsAscii(bytes: Uint8Array, marker: string): boolean {
  33:   const target = Array.from(marker, (character) => character.charCodeAt(0));
  34:
  35:   outer: for (let i = 0; i <= bytes.length - target.length; i++) {
  36:     for (let j = 0; j < target.length; j++) {
  37:       if (bytes[i + j] !== target[j]) continue outer;
  38:     }
  39:
  40:     return true;
  41:   }
  42:
  43:   return false;
  44: }
  45:
  46: async function isAnimatedImage(file: File): Promise<boolean> {
  47:   // Never flatten animated GIFs.
  48:   if (file.type === "image/gif") return true;
  49:
  50:   // APNG and animated WebP are left unchanged to preserve their animation.
  51:   if (file.type !== "image/png" && file.type !== "image/webp") {
  52:     return false;
  53:   }
  54:
  55:   const bytes = new Uint8Array(await file.arrayBuffer());
  56:
  57:   if (file.type === "image/png") {
  58:     return containsAscii(bytes, "acTL");
  59:   }
  60:
  61:   return containsAscii(bytes, "ANIM") || containsAscii(bytes, "ANMF");
  62: }
  63:
  64: function encodeWebP(
  65:   canvas: HTMLCanvasElement,
  66:   quality: number,
  67: ): Promise<Blob | null> {
  68:   return new Promise((resolve) => {
  69:     canvas.toBlob(resolve, "image/webp", quality);
  70:   });
  71: }
  72:
  73: export async function prepareImageForUpload(
  74:   file: File,
  75:   profile: ImageOptimizationProfile,
  76: ): Promise<File> {
  77:   // Videos and other non-image files are never modified.
  78:   if (!file.type.startsWith("image/")) return file;
  79:
  80:   if (file.size > MAX_SOURCE_BYTES) {
  81:     throw new Error(`${file.name} exceeds the 25 MB source-image limit.`);
  82:   }
  83:
  84:   // Preserve unsupported formats rather than changing their behavior.
  85:   if (
  86:     !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
  87:       file.type,
  88:     )
  89:   ) {
  90:     return requireUploadableOriginal(file);
  91:   }
  92:
  93:   try {
  94:     if (await isAnimatedImage(file)) {
  95:       return requireUploadableOriginal(file);
  96:     }
  97:   } catch {
  98:     // If animation detection fails, do not risk flattening an animation.
  99:     return requireUploadableOriginal(file);
 100:   }
 101:
 102:   let bitmap: ImageBitmap | undefined;
 103:
 104:   try {
 105:     bitmap = await createImageBitmap(file);
 106:
 107:     const limits = DIMENSIONS[profile];
 108:     const scale = Math.min(
 109:       1,
 110:       limits.width / bitmap.width,
 111:       limits.height / bitmap.height,
 112:     );
 113:
 114:     const width = Math.max(1, Math.round(bitmap.width * scale));
 115:     const height = Math.max(1, Math.round(bitmap.height * scale));
 116:
 117:     const canvas = document.createElement("canvas");
 118:     canvas.width = width;
 119:     canvas.height = height;
 120:
 121:     const context = canvas.getContext("2d", { alpha: true });
 122:
 123:     if (!context) {
 124:       return requireUploadableOriginal(file);
 125:     }
 126:
 127:     // Preserve aspect ratio and transparency without upscaling.
 128:     context.drawImage(bitmap, 0, 0, width, height);
 129:
 130:     for (const quality of [0.9, 0.86, 0.82, 0.78, 0.74]) {
 131:       const blob = await encodeWebP(canvas, quality);
 132:
 133:       // Do not create a WebP filename if WebP encoding is unsupported.
 134:       if (!blob || blob.type !== "image/webp") {
 135:         return requireUploadableOriginal(file);
 136:       }
 137:
 138:       if (blob.size < file.size && blob.size <= MAX_UPLOAD_BYTES) {
 139:         const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
 140:
 141:         return new File([blob], `${baseName}.webp`, {
 142:           type: "image/webp",
 143:           lastModified: file.lastModified,
 144:         });
 145:       }
 146:     }
 147:
 148:     return requireUploadableOriginal(file);
 149:   } catch {
 150:     // Never silently allow an image exceeding the existing 5 MB upload cap.
 151:     return requireUploadableOriginal(file);
 152:   } finally {
 153:     bitmap?.close();
 154:   }
 155: }
```

## 5. Reference SQL inventory and schema evidence
- `supabase/migrations/202609100002_create_homepage_banners.sql` (1745 bytes)
```sql
   1: create table if not exists public.homepage_banners (
   2:   id uuid primary key default gen_random_uuid(),
   3:   slot integer not null unique
   4:     check (slot between 1 and 4),
   5:   image_url text not null,
   6:   alt_text text,
   7:   is_active boolean not null default true,
   8:   created_at timestamptz not null default now(),
   9:   updated_at timestamptz not null default now()
  10: );
  11:
  12: create index if not exists homepage_banners_active_slot_idx
  13:   on public.homepage_banners (is_active, slot);
  14:
  15: alter table public.homepage_banners enable row level security;
  16:
  17: drop policy if exists "Public can view active homepage banners"
  18: on public.homepage_banners;
  19:
  20: create policy "Public can view active homepage banners"
  21: on public.homepage_banners
  22: for select
  23: to anon, authenticated
  24: using (is_active = true);
  25:
  26: drop policy if exists "Admins can view homepage banners"
  27: on public.homepage_banners;
  28:
  29: create policy "Admins can view homepage banners"
  30: on public.homepage_banners
  31: for select
  32: to authenticated
  33: using (public.is_admin());
  34:
  35: drop policy if exists "Admins can insert homepage banners"
  36: on public.homepage_banners;
  37:
  38: create policy "Admins can insert homepage banners"
  39: on public.homepage_banners
  40: for insert
  41: to authenticated
  42: with check (public.is_admin());
  43:
  44: drop policy if exists "Admins can update homepage banners"
  45: on public.homepage_banners;
  46:
  47: create policy "Admins can update homepage banners"
  48: on public.homepage_banners
  49: for update
  50: to authenticated
  51: using (public.is_admin())
  52: with check (public.is_admin());
  53:
  54: drop policy if exists "Admins can delete homepage banners"
  55: on public.homepage_banners;
  56:
  57: create policy "Admins can delete homepage banners"
  58: on public.homepage_banners
  59: for delete
  60: to authenticated
  61: using (public.is_admin());
```

- `supabase/migrations/202609100003_add_homepage_banner_destination_url.sql` (85 bytes)
```sql
   1: alter table public.homepage_banners
   2: add column if not exists destination_url text;
```

## 6. Importer candidates in reference
- No catalogue importer source files found in the current reference project.
- Note: historical audit snapshots mention a catalogue importer in a different checkout. This section checks only the current reference directory.

## 7. Database ordering migration drafts in Library are not assumed to be local or applied
- The local files found above are the only SQL evidence this script can inspect.
- This script cannot establish whether a migration was applied remotely.
- Live schema/policy/RPC verification must be run read-only against the intended Supabase project before UI code depends on new database objects.

## 8. Implementation decisions to finalize after reviewing this report
- Keep `products.display_order` for existing global merchandising behavior.
- Use a distinct category-local ordering field only after the target schema and storefront ordering contract are confirmed.
- Do not persist an ordering generated from a filtered, searched, or paginated subset.
- Reuse/adapt product forms, image manager, category queries, and existing ordering UI only after reviewing the source excerpts and dependencies.
- Keep Golden Template bulk import separate from manual product CRUD and drag-ordering in the feature boundary.
- Do not apply a migration or alter remote data as part of this read-only audit.

## 9. Questions this report must answer
1. Which reference files are safe to reuse or adapt with minimal coupling?
2. Does the current reference have any migration/schema contract beyond its checked-in SQL files?
3. How does product CRUD affect inventory rows, image objects, category links, and deletion cleanup?
4. Does the existing drag-order UI save the full product set or only the visible filtered set?
5. Which queries assume active products only, and how do admin reads include inactive catalogue records?
6. Is the category-ordering migration draft compatible with the actual target schema and RLS policies?
7. Is a catalogue importer present in the current reference, or only in a historical checkout?

## 10. Audit completion
- Report path: `C:\Users\ACER\Desktop\Global Admin\admin-panel\docs\audits\product-management-readiness.md`
- No application, SQL, environment, or reference files were modified.

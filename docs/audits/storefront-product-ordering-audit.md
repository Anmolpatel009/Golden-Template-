# Storefront Product Ordering Audit

Generated: 2026-10-31 21:27:30
Archive: C:\Users\ACER\Desktop\Prakrati-Maitri-Review.zip
Mode: Read-only ZIP inspection

## Archive inventory

Total files: 149

### Relevant application files
- app\collections\page.tsx
- app\products\[slug]\page.tsx
- app\shop\[category]\[subcategory]\page.tsx
- app\shop\[category]\page.tsx
- app\shop\page.tsx
- app\shop\ShopClient.tsx
- components\product\ProductConfigurator.tsx
- components\shop\AdvertisingVideoSection.tsx
- components\shop\BulkOrderForm.tsx
- components\shop\BulkOrderPopup.tsx
- components\shop\CategoryBanner.tsx
- components\shop\CategoryRail.tsx
- components\shop\CollectionBanner.tsx
- components\shop\CollectionsClient.tsx
- components\shop\CustomBagForm.tsx
- components\shop\DiwaliSaleMosaic.tsx
- components\shop\HomepagePromotionalBannerCarousel.tsx
- components\shop\HomepagePromotionalBannersMosaic.tsx
- components\shop\NewArrivalsRail.tsx
- components\shop\ProductCard.tsx
- components\shop\ShopModeSwitcher.tsx
- components\shop\ShopNavDropdown.tsx
- components\shop\ShopProductGrid.tsx
- components\shop\WeddingReturnGiftHero.tsx
- lib\shop\announcement-strip.ts
- lib\shop\category-banners.ts
- lib\shop\diwali-sale-mosaic.ts
- lib\shop\homepage.ts
- lib\shop\homepage-banners.ts
- lib\shop\homepage-merchandising.ts
- lib\shop\media.ts
- lib\shop\navbar.ts
- lib\shop\navbar-customization.ts
- lib\shop\nav-cards.ts
- lib\shop\product-card-styling.ts
- lib\shop\site-appearance.ts
- lib\supabase\client.ts
- lib\supabase\middleware.ts
- lib\supabase\server.ts
- supabase\migrations\20260906_create_storefront_nav_cards.sql
- supabase\migrations\202609060001_create_storefront_media_cms.sql
- supabase\migrations\202609080001_create_bulk_order_enquiries.sql
- supabase\migrations\202609090001_create_collection_banners.sql
- supabase\migrations\202609110001_add_razorpay_payment_tracking.sql
- supabase\migrations\202609110002_add_razorpay_webhook_helpers.sql
- supabase\migrations\202609270001_create_category_banners.sql
- supabase\migrations\202609290001_add_mobile_image_to_category_banners.sql
- supabase\migrations\202609300001_fix_razorpay_order_persistence.sql
- supabase\migrations\202609300002_add_product_short_description.sql
- supabase\migrations\202609300003_add_bulk_order_reference_images.sql
- supabase\migrations\202609300004_sync_bulk_reference_with_custom_bucket.sql
- supabase\migrations\20261005120000_allow_guest_checkout.sql
- supabase\migrations\20261005150000_add_bulk_order_quote_details.sql
- supabase\migrations\20261010170000_checkout_dynamic_pricing.sql
- supabase\migrations\20261010180000_create_wedding_return_gift_enquiries.sql
- supabase\migrations\20261011010000_add_contact_number_to_wedding_return_gift_enquiries.sql

## Package configuration
```json
{
  "name": "prakratri-matri",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build --webpack",
    "start": "next start",
    "lint": "eslint ."
  },
  "dependencies": {
    "@supabase/ssr": "^0.12.4",
    "@supabase/supabase-js": "^2.111.0",
    "next": "^16.3.1",
    "pdfkit": "^0.20.2",
    "react": "latest",
    "react-dom": "latest"
  },
  "devDependencies": {
    "@types/node": "latest",
    "@types/pdfkit": "^0.17.6",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "autoprefixer": "^10.5.4",
    "eslint": "latest",
    "eslint-config-next": "latest",
    "postcss": "^8.5.26",
    "tailwindcss": "^3.4.19",
    "typescript": "latest"
  }
}

```

## Storefront routes

## Product and category query evidence

Source excerpts matching product queries, category filters and ordering:

### app\account\orders\page.tsx
```text
  102:         line_total
  103:       )
  104:     `)
  105:     .eq("user_id", user.id)
  106:     .order("created_at", {
  107:       ascending: false,
  108:     });
  109: 
  110:   // =====================================================
  111:   // ERROR
```

### app\api\bulk-order\route.ts
```text
  146:         name,
  147:         mobile,
  148:         email,
  149:         business_name: businessName,
  150:         category_id: categoryId,
  151:         product_id: productId,
  152:         quantity,
  153:         purpose,
  154:         message,
  155:         bag_size: bagSize,
```

### app\api\checkout\prepare\route.ts
```text
   86:     // --------------------------------------------------
   87: 
   88:     const { data: products, error: productsError } =
   89:       await supabase
   90:         .from("products")
   91:         .select(
   92:           "id, name, slug, sku, price, is_active, minimum_order_quantity"
   93:         )
   94:         .in("id", productIds);
   95: 
```

### app\bulk-order\page.tsx
```text
   23: export default async function BulkOrderPage() {
   24:   const supabase = await createClient();
   25: 
   26:   const [{ data: categories }, { data: formProducts }] = await Promise.all([
   27:     supabase.from("categories").select("id, name")
   28:       .eq("is_active", true).order("name", { ascending: true }),
   29:     supabase.from("products").select("id, name, slug, category_id")
   30:       .eq("is_active", true).order("name", { ascending: true }),
   31:   ]);
   32: 
```
```text
   36: 
   37:   let bulkProducts: SharedProductCardProduct[] = [];
   38: 
   39:   if (bulkCategory) {
   40:     const { data, error } = await supabase.from("products").select(`
   41:       id, name, slug, price,
   42:       product_images (image_url, alt_text, display_order)
   43:     `)
   44:       .eq("category_id", bulkCategory.id)
   45:       .eq("is_active", true)
```

### app\checkout\success\page.tsx
```text
  135: 
  136:     // Presentation-only product suggestions are loaded even
  137:     // during direct design preview without an order ID.
  138:     const { data: products } = await supabase
  139:       .from("products")
  140:       .select(`
  141:         id,
  142:         name,
  143:         slug,
  144:         price,
```
```text
  145:         product_images (
  146:           id,
  147:           image_url,
  148:           alt_text,
  149:           display_order
  150:         )
  151:       `)
  152:       .order("display_order", {
  153:         ascending: true,
  154:         nullsFirst: false,
```

### app\collections\page.tsx
```text
   13:     { data: categories, error: categoriesError },
   14:     { data: subcategories, error: subcategoriesError },
   15:   ] = await Promise.all([
   16:     supabase
   17:       .from("products")
   18:       .select(`
   19:         id,
   20:         name,
   21:         slug,
   22:         description,
```
```text
   23:         price,
   24:         compare_at_price,
   25:         sku,
   26:         category_id,
   27:         subcategory_id,
   28:         inventory (
   29:           quantity,
   30:           reserved_quantity
   31:         ),
   32:         product_images (
```
```text
   35:           display_order
   36:         )
   37:       `)
   38:       .eq("is_active", true)
   39:       .order("display_order", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false }),
   40: 
   41:     supabase
   42:       .from("categories")
   43:       .select("id, name, slug")
   44:       .eq("is_active", true)
```
```text
   45:       .order("name", { ascending: true }),
   46: 
   47:     supabase
   48:       .from("subcategories")
   49:       .select("id, name, slug, category_id")
   50:       .eq("is_active", true)
   51:       .order("name", { ascending: true }),
   52:   ]);
   53: 
   54:   if (productsError) {
```
```text
   73:   }
   74: 
   75:   const normalizedProducts = (products ?? []).map((product) => {
   76:     const images = [...(product.product_images ?? [])].sort(
   77:       (a, b) => a.display_order - b.display_order
   78:     );
   79: 
   80:     const inventory = Array.isArray(product.inventory)
   81:       ? product.inventory[0]
   82:       : product.inventory;
```
```text
   91:         product.compare_at_price === null
   92:           ? null
   93:           : Number(product.compare_at_price),
   94:       sku: product.sku,
   95:       categoryId: product.category_id,
   96:       subcategoryId: product.subcategory_id,
   97:       availableQuantity:
   98:         Number(inventory?.quantity ?? 0) -
   99:         Number(inventory?.reserved_quantity ?? 0),
  100:       image: images[0]
```

### app\products\[slug]\page.tsx
```text
   16:   const { slug } = await params;
   17:   const supabase = await createClient();
   18: 
   19:   const { data: product, error } = await supabase
   20:     .from("products")
   21:     .select(`
   22:       id,
   23:       name,
   24:       slug,
   25:       category_id,
```
```text
   42:       product_images (
   43:         id,
   44:         image_url,
   45:         alt_text,
   46:         display_order
   47:       )
   48:     `)
   49:     .eq("slug", slug)
   50:     .eq("is_active", true)
   51:     .maybeSingle();
```
```text
   87: 
   88:   const images = Array.isArray(product.product_images)
   89:     ? [...product.product_images].sort(
   90:         (a, b) =>
   91:           (a.display_order ?? 0) -
   92:           (b.display_order ?? 0),
   93:       )
   94:     : [];
   95: 
   96:   const category = Array.isArray(product.categories)
```
```text
  119:     product_images (
  120:       id,
  121:       image_url,
  122:       alt_text,
  123:       display_order
  124:     )
  125:   `;
  126: 
  127:   let suggestedProducts: Array<{
  128:     id: string;
```
```text
  132:     product_images: Array<{
  133:       id: string;
  134:       image_url: string;
  135:       alt_text: string | null;
  136:       display_order: number | null;
  137:     }> | null;
  138:   }> = [];
  139: 
  140:   if (product.subcategory_id) {
  141:     const { data: sameSubcategory } = await supabase
```
```text
  142:       .from("products")
  143:       .select(recommendationFields)
  144:       .eq(
  145:         "subcategory_id",
  146:         product.subcategory_id,
  147:       )
  148:       .eq("is_active", true)
  149:       .neq("id", product.id)
  150:       .order("display_order", {
  151:         ascending: true,
```
```text
  160:   }
  161: 
  162:   if (suggestedProducts.length < 4) {
  163:     const { data: sameCategory } = await supabase
  164:       .from("products")
  165:       .select(recommendationFields)
  166:       .eq("category_id", product.category_id)
  167:       .eq("is_active", true)
  168:       .neq("id", product.id)
  169:       .order("display_order", {
```
```text
  215:           images: images.map((image) => ({
  216:             id: image.id,
  217:             image_url: image.image_url,
  218:             alt_text: image.alt_text,
  219:             display_order: image.display_order,
  220:           })),
  221:         }}
  222:         suggestedProducts={suggestedProducts}
  223:         suggestedProductCardConfig={
  224:           productCardStyling
```

### app\shop\page.tsx
```text
   11: import { getHomepageBanners } from "@/lib/shop/homepage-banners";
   12: import { parseDiwaliSaleMosaicConfig } from "@/lib/shop/diwali-sale-mosaic";
   13: 
   14: import {
   15:   getCategoryBanners,
   16: } from "@/lib/shop/category-banners";
   17: import CategoryBannerView from "@/components/shop/CategoryBanner";
   18: import type { CSSProperties } from "react";
   19: import { parseHomepageMerchandising } from "@/lib/shop/homepage-merchandising";
   20: import SharedProductCard from "@/components/shop/ProductCard";
```
```text
   26: 
   27: type ProductImage = {
   28:   image_url: string;
   29:   alt_text: string | null;
   30:   display_order: number;
   31: };
   32: 
   33: type Product = {
   34:   id: string;
   35:   category_id: string | null;
```
```text
   98:     }
   99: 
  100:     const { data: bulkProducts, error: bulkProductsError } =
  101:       await supabase
  102:         .from("products")
  103:         .select(`
  104:           id,
  105:           name,
  106:           slug,
  107:           description,
```
```text
  108:           price,
  109:           compare_at_price,
  110:           category_id,
  111:           subcategory_id,
  112:           display_order,
  113:           product_images (
  114:             image_url,
  115:             alt_text,
  116:             display_order
  117:           )
```
```text
  121:         .order("display_order", {
  122:           ascending: true,
  123:           nullsFirst: false,
  124:         })
  125:         .order("created_at", { ascending: false });
  126: 
  127:     if (bulkProductsError) {
  128:       console.error(
  129:         "Corporate & Bulk products fetch error:",
  130:         bulkProductsError,
```
```text
  169:       </main>
  170:     );
  171:   }
  172: 
  173:   const categoryBannersPromise = getCategoryBanners();
  174: const homepageBannersPromise = getHomepageBanners();
  175: 
  176:   const [
  177:     navCards,
  178:     videos,
```
```text
  198:     const giftingBanner = homepageSectionMap.gifting_banner;
  199:     const storyBanner = homepageSectionMap.story_banner;
  200: 
  201:   const { data, error } = await supabase
  202:     .from("products")
  203:     .select(`
  204:       id,
  205:       name,
  206:       slug,
  207:       description,
```
```text
  208:       price,
  209:       compare_at_price,
  210:       category_id,
  211:       subcategory_id,
  212:       display_order,
  213:       categories (
  214:         id,
  215:         name,
  216:         slug
  217:       ),
```
```text
  221:       ),
  222:       product_images (
  223:         image_url,
  224:         alt_text,
  225:         display_order
  226:       )
  227:     `)
  228:     .eq("is_active", true)
  229:     .order("display_order", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false });
  230: 
```
```text
  269:                 <SharedProductCard
  270:                   key={product.id}
  271:                   product={product}
  272:                   config={productCardStyling}
  273:                   isBulkEnquiry={product.category_id === bulkCategoryId}
  274:                 />
  275:               ))}
  276:             </div>
  277:           ) : (
  278:             <div className="rounded-[1.5rem] border border-[#D2B48C]/40 bg-white px-6 py-16 text-center">
```
```text
  320: 
  321:   const mostLovedProducts = products.slice(0, 6);
  322: 
  323:   const categoryBannerById = new Map(
  324:     categoryBanners.map((banner) => [banner.category_id, banner]),
  325:   );
  326: 
  327:   const homepageCategoryRows = categories
  328:     .map((category, index) => ({
  329:       category,
```
```text
  348:         : null;
  349: 
  350:       const resolvedCategoryId =
  351:         card.type === "subcategory"
  352:           ? subcategory?.category_id ?? null
  353:           : card.categoryId;
  354: 
  355:       const productsForCard =
  356:         card.type === "subcategory" && card.subcategoryId
  357:           ? products
```
```text
  362:               .slice(0, 4)
  363:           : products
  364:               .filter(
  365:                 (product) =>
  366:                   product.category_id === resolvedCategoryId,
  367:               )
  368:               .slice(0, 4);
  369: 
  370:       const hrefCategory =
  371:         card.type === "subcategory" && subcategory
```
```text
  430:   const packagingBagProducts = products
  431:     .filter((product) => getProductCategorySlug(product) === "packaging-bags")
  432:     .slice(0, 4);
  433: 
  434:     const getCategoryBannerForSlug = (slug: string) => {
  435:       const category = categories.find((item) => item.slug === slug);
  436: 
  437:       return category
  438:         ? categoryBannerById.get(category.id) ?? null
  439:         : null;
```
```text
  441: 
  442:     const laptopBagBanner = getCategoryBannerForSlug("hand-bags");
  443:     const hamperBagBanner = getCategoryBannerForSlug("hamper-bags");
  444:     const packagingBagBanner =
  445:       getCategoryBannerForSlug("packaging-bags");
  446: 
  447: 
  448:   return (
  449:     <main className="shop-page">
  450: 
```

### app\shop\[category]\page.tsx
```text
   26:   const {
   27:     data: categoryData,
   28:     error: categoryError,
   29:   } = await supabase
   30:     .from("categories")
   31:     .select(`
   32:       id,
   33:       name,
   34:       slug
   35:     `)
```
```text
   79:   const {
   80:     data: products,
   81:     error: productsError,
   82:   } = await supabase
   83:     .from("products")
   84:     .select(`
   85:       id,
   86:       name,
   87:       slug,
   88:       description,
```
```text
   97:       product_images (
   98:         id,
   99:         image_url,
  100:         alt_text,
  101:         display_order
  102:       )
  103:     `)
  104:     .eq("category_id", categoryData.id)
  105:     .eq("is_active", true)
  106:     .order("display_order", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false });
```
```text
  153:         product.product_images
  154:       )
  155:         ? [...product.product_images].sort(
  156:             (a, b) =>
  157:               a.display_order -
  158:               b.display_order
  159:           )
  160:         : [];
  161: 
  162:       return {
```

### app\shop\[category]\[subcategory]\page.tsx
```text
   30:   const {
   31:     data: categoryData,
   32:     error: categoryError,
   33:   } = await supabase
   34:     .from("categories")
   35:     .select(`
   36:       id,
   37:       name,
   38:       slug
   39:     `)
```
```text
   84:   const {
   85:     data: subcategoryData,
   86:     error: subcategoryError,
   87:   } = await supabase
   88:     .from("subcategories")
   89:     .select(`
   90:       id,
   91:       category_id,
   92:       name,
   93:       slug,
```
```text
  134:   // =====================================================
  135:   // 3. VERIFY CATEGORY → SUBCATEGORY RELATIONSHIP
  136:   // =====================================================
  137: 
  138:   if (subcategoryData.category_id !== categoryData.id) {
  139:     notFound();
  140:   }
  141: 
  142:   // =====================================================
  143:   // 4. FETCH PRODUCTS
```
```text
  146:   const {
  147:     data: products,
  148:     error: productsError,
  149:   } = await supabase
  150:     .from("products")
  151:     .select(`
  152:       id,
  153:       name,
  154:       slug,
  155:       description,
```
```text
  163:       product_images (
  164:         id,
  165:         image_url,
  166:         alt_text,
  167:         display_order
  168:       )
  169:     `)
  170:     .eq("subcategory_id", subcategoryData.id)
  171:     .eq("is_active", true)
  172:     .order("display_order", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false });
```
```text
  215: 
  216:       const images = Array.isArray(product.product_images)
  217:         ? [...product.product_images].sort(
  218:             (a, b) =>
  219:               (a.display_order ?? 0) -
  220:               (b.display_order ?? 0)
  221:           )
  222:         : [];
  223: 
  224:       return {
```

### components\product\ProductConfigurator.tsx
```text
   18: type ProductImage = {
   19:   id: string;
   20:   image_url: string;
   21:   alt_text: string | null;
   22:   display_order: number | null;
   23: };
   24: 
   25: type ProductData = {
   26:   id: string;
   27:   name: string;
```

### components\shop\BulkOrderForm.tsx
```text
   11: type Product = {
   12:   id: string;
   13:   name: string;
   14:   slug: string;
   15:   category_id: string | null;
   16: };
   17: 
   18: type Props = {
   19:   categories: Category[];
   20:   products: Product[];
```
```text
  104:     if (!product) return;
  105: 
  106:     setForm((current) => ({
  107:       ...current,
  108:       categoryId: product.category_id ?? "",
  109:       productId: product.id,
  110:     }));
  111: 
  112:     setMoreOpen(true);
  113:   }, [preselectedProductId, products]);
```
```text
  115:   const filteredProducts = useMemo(() => {
  116:     if (!form.categoryId) return products;
  117: 
  118:     return products.filter(
  119:       (product) => product.category_id === form.categoryId
  120:     );
  121:   }, [products, form.categoryId]);
  122: 
  123:   function updateField(
  124:     field: Exclude<keyof typeof form, "planning">,
```

### components\shop\CollectionsClient.tsx
```text
   31: type Subcategory = {
   32:   id: string;
   33:   name: string;
   34:   slug: string;
   35:   category_id: string;
   36: };
   37: 
   38: type Props = {
   39:   products: Product[];
   40:   categories: Category[];
```
```text
   58:   const availableSubcategories = useMemo(() => {
   59:     if (category === "all") return subcategories;
   60: 
   61:     return subcategories.filter(
   62:       (item) => item.category_id === category
   63:     );
   64:   }, [category, subcategories]);
   65: 
   66:   const filteredProducts = useMemo(() => {
   67:     const query = search.trim().toLowerCase();
```
```text
  320:                         ? [
  321:                             {
  322:                               image_url: product.image.imageUrl,
  323:                               alt_text: product.image.altText,
  324:                               display_order: 0,
  325:                             },
  326:                           ]
  327:                         : [],
  328:                     }}
  329:                     config={productCardStyling}
```

### components\shop\DiwaliSaleMosaic.tsx
```text
    6: 
    7: type CatalogProductImage = {
    8:   image_url: string;
    9:   alt_text: string | null;
   10:   display_order: number;
   11: };
   12: 
   13: type CatalogProduct = {
   14:   id: string;
   15:   category_id: string | null;
```
```text
   55: function productImage(product: CatalogProduct | undefined): CatalogProductImage | null {
   56:   if (!product?.product_images?.length) return null;
   57:   return [...product.product_images]
   58:     .filter((image) => typeof image.image_url === "string" && image.image_url.trim())
   59:     .sort((a, b) => a.display_order - b.display_order)[0] ?? null;
   60: }
   61: 
   62: function formatPrice(price: number): string {
   63:   return `₹${Math.round(price).toLocaleString("en-IN")}`;
   64: }
```
```text
  160:     }
  161: 
  162:     const keywords = SLOT_KEYWORDS[index];
  163:     const available = products.filter((product) => !used.has(product.id));
  164:     const outsideToteCategory = available.filter((product) => product.category_id !== excludedCategoryId);
  165:     const pool = outsideToteCategory.length ? outsideToteCategory : available;
  166:     const matching = pool.filter((product) => {
  167:       const name = product.name.toLowerCase();
  168:       return keywords.some((keyword) => name.includes(keyword));
  169:     });
```
```text
  191:     categories.find((category) => category.name.trim().toLowerCase() === "tote bags") ??
  192:     categories.find((category) => category.name.toLowerCase().includes("tote"));
  193: 
  194:   const toteProducts = toteCategory
  195:     ? products.filter((product) => product.category_id === toteCategory.id)
  196:     : [];
  197:   const toteRepresentative =
  198:     toteProducts.find((product) => Boolean(productImage(product))) ?? toteProducts[0];
  199:   const totePhoto = productImage(toteRepresentative);
  200:   const toteHref = toteCategory ? `/shop/${toteCategory.slug}` : "/shop";
```
```text
  230:             className={`${styles["pm-dm-tile"]} ${styles["pm-dm-tile--tote"]}`}
  231:             href={toteHref}
  232:             onClick={() => trackEvent("pm_diwali_tile_click", "DiwaliTileClick", {
  233:               tile: "tote-category",
  234:               category_id: toteCategory?.id ?? null,
  235:               category_name: toteCategory?.name ?? "Tote Bags",
  236:             })}
  237:             aria-label="Shop the Tote Bags category"
  238:           >
  239:             {totePhoto ? (
```

### components\shop\ProductCard.tsx
```text
   10: 
   11: type ProductCardImage = {
   12:   image_url: string;
   13:   alt_text?: string | null;
   14:   display_order?: number | null;
   15: };
   16: 
   17: export type SharedProductCardProduct = {
   18:   id: string;
   19:   name: string;
```
```text
   54:         (product.image
   55:           ? [{
   56:               image_url: product.image.imageUrl,
   57:               alt_text: product.image.altText ?? null,
   58:               display_order: 0,
   59:             }]
   60:           : [])
   61:       )].sort(
   62:         (a, b) =>
   63:           (a.display_order ?? 0) - (b.display_order ?? 0),
```

### components\shop\ShopProductGrid.tsx
```text
    5: 
    6: type ProductImage = {
    7:   image_url: string;
    8:   alt_text: string | null;
    9:   display_order: number;
   10: };
   11: 
   12: type Category = {
   13:   id: string;
   14:   name: string;
```
```text
   67:       const images = [
   68:         ...(product.product_images ?? []),
   69:       ].sort(
   70:         (a, b) =>
   71:           a.display_order - b.display_order
   72:       );
   73: 
   74:       if (!categoryMap.has(category.id)) {
   75:         categoryMap.set(category.id, {
   76:           id: category.id,
```
```text
  201:             const images = [
  202:               ...(product.product_images ?? []),
  203:             ].sort(
  204:               (a, b) =>
  205:                 a.display_order -
  206:                 b.display_order
  207:             );
  208: 
  209:             const primaryImage = images[0];
  210:             const secondaryImage = images[1];
```

### components\storefront\GlobalStorefrontHeader.tsx
```text
   11: };
   12: 
   13: type Subcategory = {
   14:   id: string;
   15:   category_id: string;
   16:   name: string;
   17:   slug: string;
   18:   is_active: boolean;
   19:   display_order: number;
   20: };
```

### components\storefront\TwoDoorsHeader.tsx
```text
   14: };
   15: 
   16: type StoreSubcategory = {
   17:   id: string;
   18:   category_id: string;
   19:   name: string;
   20:   slug: string;
   21:   is_active: boolean;
   22:   display_order: number;
   23: };
```
```text
   57: function makeCategoryViews(categories: StoreCategory[], subcategories: StoreSubcategory[]): CategoryView[] {
   58:   return categories.filter((category) => category.is_active).map((category) => {
   59:     const href = `/shop/${category.slug}`;
   60:     const children = subcategories
   61:       .filter((subcategory) => subcategory.is_active && subcategory.category_id === category.id)
   62:       .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0) || a.name.localeCompare(b.name));
   63:     const links: LinkItem[] = children.length
   64:       ? children.map((subcategory) => ({
   65:           label: subcategory.name,
   66:           href: `${href}/${subcategory.slug}`,
```
```text
   91:       continue;
   92:     }
   93:     if (item.type === "subcategory") {
   94:       const subcategory = subcategories.find((candidate) => candidate.id === item.id);
   95:       const parent = subcategory && categories.find((candidate) => candidate.id === subcategory.category_id);
   96:       if (subcategory && parent) rows.push({ key: item.key, label: item.label?.trim() || subcategory.name, type: "link", href: `/shop/${parent.slug}/${subcategory.slug}` });
   97:       continue;
   98:     }
   99:     if (item.type === "new") rows.push({ key: item.key, label: item.label?.trim() || "NEW", type: "link", href: item.href || "/shop?category=new" });
  100:     else if (item.type === "reviews") rows.push({ key: item.key, label: item.label?.trim() || "REVIEWS", type: "link", href: item.href || "/reviews" });
```

### lib\shop\category-banners.ts
```text
    1: import { createClient } from "@/lib/supabase/server";
    2: 
    3: export type CategoryBanner = {
    4:   id: string;
    5:   category_id: string;
    6:   image_url: string;
    7:   mobile_image_url: string | null;
    8:   alt_text: string | null;
    9: };
   10: 
```
```text
   12:   const supabase = await createClient();
   13: 
   14:   const { data, error } = await supabase
   15:     .from("category_banners")
   16:     .select("id, category_id, image_url, mobile_image_url, alt_text")
   17:     .eq("is_active", true)
   18:     .order("created_at", { ascending: true });
   19: 
   20:   if (error) {
   21:     console.error("Category banner fetch error:", error);
```
```text
   24: 
   25:   return (data ?? []) as CategoryBanner[];
   26: }
   27: 
   28: export async function getCategoryBanner(
   29:   categoryId: string
   30: ): Promise<CategoryBanner | null> {
   31:   const supabase = await createClient();
   32: 
   33:   const { data, error } = await supabase
```

### lib\shop\diwali-sale-mosaic.ts
```text
   78:       enabled: raw.enabled !== false,
   79:       eyebrow: typeof raw.eyebrow === "string" ? raw.eyebrow : "LIMITED PERIOD",
   80:       title: typeof raw.title === "string" ? raw.title : "Diwali Sale",
   81:       endsText: typeof raw.endsText === "string" ? raw.endsText : "Ends Diwali night",
   82:       toteCategoryId: nullableString(raw.toteCategoryId ?? raw.tote_category_id),
   83:       productSlots,
   84:       saleEnd,
   85:       hideAfterEnd: raw.hideAfterEnd !== false && raw.hide_after_end !== false,
   86:     };
   87:   } catch {
```

### lib\shop\homepage-banners.ts
```text
   17:     .select(
   18:       "id, slot, image_url, alt_text, destination_url, is_active"
   19:     )
   20:     .eq("is_active", true)
   21:     .order("slot", { ascending: true });
   22: 
   23:   if (error) {
   24:     console.error("Homepage banner fetch error:", error);
   25:     return [];
   26:   }
```

### lib\shop\homepage-merchandising.ts
```text
  197:               ? card.slot
  198:               : index + 1;
  199: 
  200:           const categoryId =
  201:             typeof (card.categoryId ?? card.category_id) ===
  202:             "string"
  203:               ? String(
  204:                   card.categoryId ?? card.category_id,
  205:                 )
  206:               : null;
```
```text
  207: 
  208:           const subcategoryId =
  209:             typeof (
  210:               card.subcategoryId ??
  211:               card.subcategory_id
  212:             ) === "string"
  213:               ? String(
  214:                   card.subcategoryId ??
  215:                     card.subcategory_id,
  216:                 )
```

### lib\shop\homepage.ts
```text
   31:         media_id
   32:       `
   33:     )
   34:     .eq("is_active", true)
   35:     .order("display_order", { ascending: true });
   36: 
   37:   if (error) {
   38:     console.error(
   39:       `Failed to load homepage sections: ${error.message}`
   40:     );
```

### lib\shop\media.ts
```text
   17:       "id, title, file_url, thumbnail_url, alt_text"
   18:     )
   19:     .eq("media_type", "video")
   20:     .eq("is_active", true)
   21:     .order("created_at", { ascending: false });
   22: 
   23:   if (error) {
   24:     console.error(
   25:       `Failed to load storefront videos: ${error.message}`
   26:     );
```

### lib\shop\nav-cards.ts
```text
    5:   card_type: "category" | "subcategory" | "product" | "custom";
    6:   title: string;
    7:   image_url: string | null;
    8:   href: string | null;
    9:   display_order: number;
   10: };
   11: 
   12: export async function getStorefrontNavCards() {
   13:   const supabase = await createClient();
   14: 
```
```text
   19:       card_type,
   20:       title,
   21:       image_url,
   22:       href,
   23:       display_order
   24:     `)
   25:     .eq("is_active", true)
   26:     .order("display_order", { ascending: true });
   27: 
   28:   if (error) {
```

### lib\shop\navbar.ts
```text
    7:     { data: categories, error: categoriesError },
    8:     { data: subcategories, error: subcategoriesError },
    9:   ] = await Promise.all([
   10:     supabase
   11:       .from("categories")
   12:       .select(`
   13:         id,
   14:         name,
   15:         slug,
   16:         image_url,
```
```text
   19:       .eq("is_active", true)
   20:       .order("name", { ascending: true }),
   21: 
   22:     supabase
   23:       .from("subcategories")
   24:       .select(`
   25:         id,
   26:         category_id,
   27:         name,
   28:         slug,
```
```text
   29:         is_active,
   30:         display_order
   31:       `)
   32:       .eq("is_active", true)
   33:       .order("display_order", { ascending: true })
   34:       .order("name", { ascending: true }),
   35:   ]);
   36: 
   37:   if (categoriesError) {
   38:     throw new Error(
```

### supabase\migrations\202609060001_create_storefront_media_cms.sql
```text
   55: 
   56:   media_id uuid references public.storefront_media(id)
   57:     on delete set null,
   58: 
   59:   display_order integer not null default 0,
   60: 
   61:   is_active boolean not null default true,
   62: 
   63:   created_at timestamptz not null default now(),
   64: 
```
```text
   66: );
   67: 
   68: 
   69: create index if not exists homepage_sections_order_idx
   70:   on public.homepage_sections (is_active, display_order);
   71: 
   72: 
   73: -- ============================================================
   74: -- UPDATED_AT TRIGGER
   75: -- ============================================================
```
```text
  254:   title,
  255:   description,
  256:   cta_text,
  257:   cta_url,
  258:   display_order
  259: )
  260: values
  261: 
  262: (
  263:   'hero',
```

### supabase\migrations\20260906_create_storefront_nav_cards.sql
```text
    3: 
    4:   card_type text not null
    5:     check (card_type in ('category', 'subcategory', 'product', 'custom')),
    6: 
    7:   category_id uuid references public.categories(id) on delete cascade,
    8:   subcategory_id uuid references public.subcategories(id) on delete cascade,
    9:   product_id uuid references public.products(id) on delete cascade,
   10: 
   11:   title text not null,
   12:   image_url text,
```
```text
   19:   updated_at timestamptz not null default now(),
   20: 
   21:   constraint storefront_nav_cards_source_check
   22:     check (
   23:       (card_type = 'category' and category_id is not null and subcategory_id is null and product_id is null)
   24:       or
   25:       (card_type = 'subcategory' and subcategory_id is not null and category_id is null and product_id is null)
   26:       or
   27:       (card_type = 'product' and product_id is not null and category_id is null and subcategory_id is null)
   28:       or
```
```text
   30:     )
   31: );
   32: 
   33: create index if not exists storefront_nav_cards_order_idx
   34:   on public.storefront_nav_cards (is_active, display_order);
   35: 
   36: create index if not exists storefront_nav_cards_category_idx
   37:   on public.storefront_nav_cards (category_id);
   38: 
   39: create index if not exists storefront_nav_cards_subcategory_idx
```

### supabase\migrations\202609080001_create_bulk_order_enquiries.sql
```text
    6:   email text,
    7: 
    8:   business_name text,
    9: 
   10:   category_id uuid references public.categories(id) on delete set null,
   11:   product_id uuid references public.products(id) on delete set null,
   12: 
   13:   quantity integer not null check (quantity > 0),
   14: 
   15:   purpose text not null,
```

### supabase\migrations\202609270001_create_category_banners.sql
```text
    1: create table if not exists public.category_banners (
    2:   id uuid primary key default gen_random_uuid(),
    3: 
    4:   category_id uuid not null
    5:     references public.categories(id)
    6:     on delete cascade,
    7: 
    8:   image_url text not null,
    9:   alt_text text,
```
```text
   12:   created_at timestamptz not null default now(),
   13:   updated_at timestamptz not null default now(),
   14: 
   15:   constraint category_banners_category_unique
   16:     unique (category_id)
   17: );
   18: 
   19: create index if not exists category_banners_active_category_idx
   20:   on public.category_banners (is_active, category_id);
   21: 
```

### supabase\migrations\202609300002_add_product_short_description.sql
```text
    1: alter table public.products
    2:   add column if not exists short_description text;
    3: 
    4: create or replace function public.create_product_with_inventory_with_short_description(
    5:   p_category_id uuid,
    6:   p_subcategory_id uuid,
    7:   p_name text,
    8:   p_slug text,
    9:   p_description text,
   10:   p_short_description text,
```
```text
   26:     raise exception 'Not authorized';
   27:   end if;
   28: 
   29:   new_product_id := public.create_product_with_inventory(
   30:     p_category_id,
   31:     p_subcategory_id,
   32:     p_name,
   33:     p_slug,
   34:     p_description,
   35:     p_price,
```

### supabase\migrations\20261010170000_checkout_dynamic_pricing.sql
```text
   27:   v_promo jsonb;
   28:   v_product_id uuid;
   29:   v_quantity integer;
   30:   v_price numeric;
   31:   v_category_id text;
   32:   v_subcategory_id text;
   33:   v_subtotal numeric(12,2) := 0;
   34:   v_delivery_fee numeric(12,2) := 0;
   35:   v_delivery_amount numeric(12,2) := 80;
   36:   v_threshold numeric(12,2) := 999;
```
```text
   72:     v_quantity := nullif(v_item->>'quantity','')::integer;
   73:     if v_product_id is null or v_quantity is null or v_quantity < 1 then
   74:       raise exception 'Invalid cart item.';
   75:     end if;
   76:     select p.price, p.category_id::text, p.subcategory_id::text
   77:       into v_price, v_category_id, v_subcategory_id
   78:     from public.products p where p.id = v_product_id;
   79:     if not found then raise exception 'Product is unavailable.'; end if;
   80:     if v_price is null or v_price < 0 then raise exception 'Invalid product price.'; end if;
   81:     v_subtotal := v_subtotal + (v_price * v_quantity);
```
```text
   95:           select coalesce(sum((e.value->>'quantity')::integer),0)::integer
   96:             into v_match_quantity
   97:           from jsonb_array_elements(p_items) as e(value)
   98:           join public.products p on p.id = nullif(e.value->>'productId','')::uuid
   99:           where p.category_id::text = v_charge->>'categoryId'
  100:             and (coalesce(v_charge->>'subcategoryId','') = ''
  101:               or p.subcategory_id::text = v_charge->>'subcategoryId');
  102:           if coalesce(v_match_quantity,0) > 0 then
  103:             if v_charge->>'application' = 'once_per_order' then
  104:               v_charges_total := v_charges_total + v_charge_amount;
```

## Audit limitations

- No archive extraction was performed.
- No storefront files were modified.
- No environment files or credential values were read.
- Static source inspection does not confirm live database behaviour.
- Live storefront queries and schema still need verification.
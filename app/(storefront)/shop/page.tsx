import { getStorefrontCategories, getStorefrontProducts } from "@/lib/storefront/catalog";
import { ProductGrid } from "@/components/storefront/master-theme/product-grid";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const [products, categories] = await Promise.all([
    getStorefrontProducts({ limit: 100 }),
    getStorefrontCategories(),
  ]);
  return <main className="gt-page-wrap"><div className="gt-breadcrumb"><a href="/">Home</a> / Shop</div><ProductGrid products={products} categories={categories} heading="The collection" description="Explore the pieces currently available in the store."/></main>;
}

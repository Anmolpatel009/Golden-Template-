import { notFound } from "next/navigation";
import { getStorefrontCategories, getStorefrontCategoryBySlug, getStorefrontProducts } from "@/lib/storefront/catalog";
import { ProductGrid } from "@/components/storefront/master-theme/product-grid";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = await getStorefrontCategoryBySlug(slug);
  if (!category) notFound();
  const [products, categories] = await Promise.all([
    getStorefrontProducts({ categoryId: category.id, limit: 100 }),
    getStorefrontCategories(),
  ]);
  return <main className="gt-page-wrap"><div className="gt-breadcrumb"><a href="/">Home</a> / <a href="/shop">Shop</a> / {category.name}</div><ProductGrid products={products} categories={categories} heading={category.name} description={category.description || `Explore ${category.name.toLowerCase()} from the current collection.`}/></main>;
}

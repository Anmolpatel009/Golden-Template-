import { notFound } from "next/navigation";
import Link from "next/link";
import { getStorefrontProductBySlug, getStorefrontProducts } from "@/lib/storefront/catalog";
import { ProductCard } from "@/components/storefront/master-theme/product-card";
import { ProductPurchasePanel } from "@/components/storefront/master-theme/product-purchase-panel";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);
  if (!product) notFound();
  const related = (await getStorefrontProducts({ categoryId: product.category_id ?? undefined, limit: 5 })).filter((item) => item.id !== product.id).slice(0, 4);
  return (
    <main className="gt-page-wrap">
      <div className="gt-breadcrumb"><Link href="/">Home</Link> / <Link href="/shop">Shop</Link> / {product.name}</div>
      <section className="gt-product-detail">
        <div className="gt-product-gallery">
          {product.images.length ? product.images.slice(0, 4).map((image) => <div className="gt-product-gallery-image" key={image.id}><img src={image.image_url} alt={image.alt_text || product.name}/></div>) : <div className="gt-product-gallery-empty">Product imagery<br/>not added yet</div>}
        </div>
        <div className="gt-product-detail-copy">
          <span className="gt-eyebrow">{product.category_name || "THE COLLECTION"}</span>
          <h1>{product.name}</h1>
          {product.short_description ? <p className="gt-product-short-desc">{product.short_description}</p> : null}
          <ProductPurchasePanel product={product}/>
          {product.description ? <div className="gt-product-description"><h2>About this piece</h2><p>{product.description}</p></div> : null}
        </div>
      </section>
      {related.length ? <section className="gt-related-section"><div className="gt-section-heading"><div><span className="gt-eyebrow">KEEP EXPLORING</span><h2>You may also like.</h2></div></div><div className="gt-product-grid">{related.map((item) => <ProductCard key={item.id} product={item}/>)}</div></section> : null}
    </main>
  );
}

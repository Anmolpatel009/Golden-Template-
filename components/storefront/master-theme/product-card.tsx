import Link from "next/link";
import type { StorefrontProduct } from "@/lib/storefront/catalog";
import { QuickAddButton } from "./quick-add-button";

export function ProductCard({ product }: { product: StorefrontProduct }) {
  const image = product.images[0];
  const hasDiscount = product.compare_at_price !== null && product.compare_at_price > product.price;
  return (
    <article className="gt-product-card">
      <Link className="gt-product-image" href={`/products/${product.slug}`}>
        {image ? (
          // Product image URLs are public Supabase storage URLs managed from Admin.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.image_url} alt={image.alt_text || product.name} loading="lazy" />
        ) : <span className="gt-image-empty">Product image<br/>not added yet</span>}
        {product.available_quantity <= 0 ? <span className="gt-product-label">Sold out</span> : null}
      </Link>
      <div className="gt-product-meta">
        <div className="gt-product-category">{product.category_name || "Collection"}</div>
        <Link className="gt-product-name" href={`/products/${product.slug}`}>{product.name}</Link>
        <div className="gt-product-price">
          <strong>₹{product.price.toLocaleString("en-IN")}</strong>
          {hasDiscount ? <del>₹{product.compare_at_price!.toLocaleString("en-IN")}</del> : null}
        </div>
        {product.short_description ? <p>{product.short_description}</p> : null}
        <QuickAddButton product={product} />
      </div>
    </article>
  );
}

"use client";

import Link from "next/link";
import { useCart } from "./cart-provider";

export function CartPageClient() {
  const { items, subtotal, hydrated, setQuantity, removeItem } = useCart();
  if (!hydrated) return <div className="gt-empty-state"><p>Loading your bag…</p></div>;
  if (!items.length) return <div className="gt-empty-state"><span>✦</span><h1>Your bag is waiting</h1><p>When you find something you love, it will be here.</p><Link className="gt-button gt-button-primary" href="/shop">Explore the collection</Link></div>;

  return (
    <div className="gt-cart-layout">
      <div className="gt-cart-lines">
        {items.map((item) => (
          <article className="gt-cart-line" key={item.productId}>
            <div className="gt-cart-image">
              {item.imageUrl ? <img src={item.imageUrl} alt={item.name} /> : <span>No image</span>}
            </div>
            <div className="gt-cart-info"><Link href={`/products/${item.slug}`}>{item.name}</Link>{item.sku ? <small>SKU · {item.sku}</small> : null}<strong>₹{item.price.toLocaleString("en-IN")}</strong><button type="button" onClick={() => removeItem(item.productId)}>Remove</button></div>
            <div className="gt-cart-quantity"><button type="button" disabled={item.quantity <= item.minimumOrderQuantity} onClick={() => setQuantity(item.productId, item.quantity - 1)}>−</button><span>{item.quantity}</span><button type="button" disabled={item.quantity >= item.availableQuantity} onClick={() => setQuantity(item.productId, item.quantity + 1)}>+</button></div>
          </article>
        ))}
      </div>
      <aside className="gt-order-summary"><span className="gt-eyebrow">ORDER SUMMARY</span><h2>Your bag</h2><div><span>Subtotal</span><strong>₹{subtotal.toLocaleString("en-IN")}</strong></div><div><span>Shipping</span><span>Calculated at checkout</span></div><div className="gt-summary-total"><span>Estimated total</span><strong>₹{subtotal.toLocaleString("en-IN")}</strong></div><Link className="gt-button gt-button-primary" href="/checkout">Continue to checkout ↗</Link><Link className="gt-continue-link" href="/shop">Continue shopping</Link></aside>
    </div>
  );
}

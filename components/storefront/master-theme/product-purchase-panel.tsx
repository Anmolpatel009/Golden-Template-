"use client";

import Link from "next/link";
import { useState } from "react";
import type { StorefrontProduct } from "@/lib/storefront/catalog";
import { useCart } from "./cart-provider";

export function ProductPurchasePanel({ product }: { product: StorefrontProduct }) {
  const { addItem } = useCart();
  const minimum = Math.max(1, product.minimum_order_quantity);
  const [quantity, setQuantity] = useState(minimum);
  const [message, setMessage] = useState("");
  const canBuy = product.available_quantity >= minimum;

  function add() {
    const added = addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      imageUrl: product.images[0]?.image_url ?? null,
      sku: product.sku,
      minimumOrderQuantity: minimum,
      availableQuantity: product.available_quantity,
    }, quantity);
    setMessage(added ? "Added to your bag." : "The available stock is lower than this quantity.");
  }

  return (
    <div className="gt-purchase-panel">
      <div className="gt-pdp-price"><strong>₹{product.price.toLocaleString("en-IN")}</strong>{product.compare_at_price && product.compare_at_price > product.price ? <del>₹{product.compare_at_price.toLocaleString("en-IN")}</del> : null}</div>
      <p className="gt-tax-note">Inclusive of applicable taxes</p>
      <div className="gt-stock-line"><span className={canBuy ? "gt-stock-dot" : "gt-stock-dot is-out"}/>{canBuy ? `${product.available_quantity} available` : "Currently unavailable"}</div>
      {product.sku ? <div className="gt-sku">SKU: {product.sku}</div> : null}
      <div className="gt-quantity-row">
        <span>Quantity <small>· minimum {minimum}</small></span>
        <div className="gt-quantity-control">
          <button type="button" aria-label="Decrease quantity" disabled={quantity <= minimum} onClick={() => setQuantity((value) => Math.max(minimum, value - 1))}>−</button>
          <output>{quantity}</output>
          <button type="button" aria-label="Increase quantity" disabled={quantity >= product.available_quantity} onClick={() => setQuantity((value) => Math.min(product.available_quantity, value + 1))}>+</button>
        </div>
      </div>
      <button className="gt-button gt-button-primary gt-add-bag" type="button" disabled={!canBuy || quantity > product.available_quantity} onClick={add}>Add to bag</button>
      {message ? <p className="gt-action-message" role="status">{message} {message.startsWith("Added") ? <Link href="/cart">View bag ↗</Link> : null}</p> : null}
      <div className="gt-purchase-perks"><span>✧ Secure checkout</span><span>✧ Order support</span><span>✧ Carefully packed</span></div>
    </div>
  );
}

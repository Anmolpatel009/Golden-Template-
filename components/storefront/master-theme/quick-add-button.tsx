"use client";

import { useState } from "react";
import type { StorefrontProduct } from "@/lib/storefront/catalog";
import { useCart } from "./cart-provider";

export function QuickAddButton({ product }: { product: StorefrontProduct }) {
  const { addItem } = useCart();
  const [message, setMessage] = useState("");
  const available = product.available_quantity >= product.minimum_order_quantity;

  function handleAdd() {
    const added = addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      imageUrl: product.images[0]?.image_url ?? null,
      sku: product.sku,
      minimumOrderQuantity: product.minimum_order_quantity,
      availableQuantity: product.available_quantity,
    }, product.minimum_order_quantity);
    setMessage(added ? "Added to bag" : "Not enough stock");
    window.setTimeout(() => setMessage(""), 1800);
  }

  return (
    <button className="gt-quick-add" type="button" disabled={!available} onClick={handleAdd}>
      {message || (available ? "Quick add +" : "Unavailable")}
    </button>
  );
}

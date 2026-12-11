"use client";

import Link from "next/link";
import { useMemo, useState, type ChangeEvent } from "react";
import type { StorefrontCategory, StorefrontProduct } from "@/lib/storefront/catalog";
import { ProductCard } from "./product-card";

export function ProductGrid({
  products,
  categories,
  heading = "The collection",
  description = "Explore the pieces currently available in the store.",
}: {
  products: StorefrontProduct[];
  categories: StorefrontCategory[];
  heading?: string;
  description?: string;
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [category, setCategory] = useState("all");

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    const result = products.filter((product) => {
      const matchesSearch = !term || `${product.name} ${product.sku ?? ""} ${product.short_description ?? ""}`.toLowerCase().includes(term);
      const matchesCategory = category === "all" || product.category_id === category;
      return matchesSearch && matchesCategory;
    });
    if (sort === "price-low") result.sort((a, b) => a.price - b.price);
    if (sort === "price-high") result.sort((a, b) => b.price - a.price);
    if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [products, search, sort, category]);

  return (
    <section className="gt-shop-section">
      <div className="gt-section-heading">
        <div><span className="gt-eyebrow">THE EDIT</span><h1>{heading}</h1><p>{description}</p></div>
        <span className="gt-result-count">{visible.length} {visible.length === 1 ? "piece" : "pieces"}</span>
      </div>
      <div className="gt-shop-controls">
        <input value={search} onChange={(event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value)} placeholder="Search products…" aria-label="Search products" />
        <select value={category} onChange={(event: ChangeEvent<HTMLSelectElement>) => setCategory(event.target.value)} aria-label="Filter by category">
          <option value="all">All categories</option>
          {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <select value={sort} onChange={(event: ChangeEvent<HTMLSelectElement>) => setSort(event.target.value)} aria-label="Sort products">
          <option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name</option>
        </select>
      </div>
      {visible.length ? (
        <div className="gt-product-grid">{visible.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      ) : (
        <div className="gt-empty-state"><span>✦</span><h2>No products to show yet</h2><p>Active products added in Admin → Products will appear here automatically.</p><Link href="/admin/products">Open product management ↗</Link></div>
      )}
    </section>
  );
}

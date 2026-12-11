"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./cart-provider";
import type { StorefrontCategory } from "@/lib/storefront/catalog";
import type { StorefrontConfig } from "@/lib/storefront/config-types";

export function StorefrontHeader({
  categories,
  config,
}: {
  categories: StorefrontCategory[];
  config: StorefrontConfig;
}) {
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {config.brand.announcementEnabled && config.brand.announcementText ? (
        <div className="gt-announcement"><span>✦</span> {config.brand.announcementText} <span>✦</span></div>
      ) : null}
      <header className="gt-header">
        <button className="gt-menu-toggle" type="button" aria-label="Toggle menu" onClick={() => setMenuOpen((value) => !value)}>☰</button>
        <Link className="gt-brand" href="/" aria-label="Store home">
          {config.brand.logoUrl ? (
            <img src={config.brand.logoUrl} alt={config.brand.name} className="gt-brand-image" />
          ) : (
            <span className="gt-brand-mark">{(config.brand.name || "S").trim().slice(0, 1).toUpperCase()}</span>
          )}
          <span><strong>{config.brand.name}</strong><small>{config.brand.tagline}</small></span>
        </Link>
        <nav className={`gt-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
          {config.navigation.showShopAll ? <Link href="/shop" onClick={() => setMenuOpen(false)}>Shop all</Link> : null}
          {config.navigation.showCategories ? categories.slice(0, config.navigation.categoryLimit).map((category) => (
            <Link key={category.id} href={`/shop/${category.slug}`} onClick={() => setMenuOpen(false)}>{category.name}</Link>
          )) : null}
          {config.navigation.customLinks.filter((item) => item.enabled).map((item, index) => (
            <Link key={`${item.href}-${index}`} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</Link>
          ))}
          {config.navigation.showStory && config.story.enabled ? <Link href="/#gt-story" onClick={() => setMenuOpen(false)}>Our story</Link> : null}
        </nav>
        <div className="gt-header-actions">
          <Link className="gt-icon-link" href="/shop" aria-label="Browse shop">⌕</Link>
          <Link className="gt-bag-link" href="/cart" aria-label={`Shopping bag with ${itemCount} items`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>
            <span>Bag</span><b>{itemCount}</b>
          </Link>
        </div>
      </header>
    </>
  );
}

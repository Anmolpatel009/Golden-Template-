import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { getStorefrontCategories, getStorefrontProducts } from "@/lib/storefront/catalog";
import { getPublishedStorefrontConfig } from "@/lib/storefront/config";
import { ProductCard } from "@/components/storefront/master-theme/product-card";
import type { StorefrontHomeSection } from "@/lib/storefront/config-types";

export const dynamic = "force-dynamic";

export default async function StorefrontHomePage() {
  const [categories, products, config] = await Promise.all([
    getStorefrontCategories(),
    getStorefrontProducts({ limit: 8 }),
    getPublishedStorefrontConfig(),
  ]);

  const sections: Record<StorefrontHomeSection, ReactNode> = {
    categories: config.visibility.categories ? (
      <section className="gt-category-section">
        <div className="gt-section-topline"><span className="gt-eyebrow">FIND YOUR EDIT</span><Link href="/shop">View all categories ↗</Link></div>
        {categories.length ? <div className="gt-category-rail">{categories.map((category) => (
          <Link className="gt-category-item" key={category.id} href={`/shop/${category.slug}`}>
            <span className="gt-category-image">{category.image_url ? <img src={category.image_url} alt={category.name} loading="lazy"/> : <span>✦</span>}</span>
            <strong>{category.name}</strong>
          </Link>
        ))}</div> : <p className="gt-inline-empty">Active categories created in Admin will appear here.</p>}
      </section>
    ) : null,
    editorial: config.visibility.editorial && config.editorial.enabled ? (
      <section className="gt-editorial-band">
        <div className="gt-editorial-photo">
          {config.editorial.imageUrl ? <img src={config.editorial.imageUrl} alt={config.editorial.title} loading="lazy"/> : <div className="gt-image-empty"><span>ADD AN EDITORIAL IMAGE</span><small>Configure this section in Admin → Storefront Setup</small></div>}
        </div>
        <div className="gt-editorial-copy"><span className="gt-eyebrow">{config.editorial.eyebrow}</span><h2>{config.editorial.title}<br/><em>{config.editorial.highlight}</em></h2><p>{config.editorial.description}</p><Link className="gt-button gt-button-outline" href={config.editorial.ctaHref || "/shop"}>{config.editorial.ctaLabel || "Discover the edit"} ↗</Link></div>
      </section>
    ) : null,
    featuredProducts: config.visibility.featuredProducts ? (
      <section className="gt-featured-section">
        <div className="gt-section-heading"><div><span className="gt-eyebrow">THE COLLECTION</span><h2>Pieces to come back to.</h2><p>Browse active products currently available in the store.</p></div><Link className="gt-text-link" href="/shop">Shop all products ↗</Link></div>
        {products.length ? <div className="gt-product-grid">{products.slice(0, 8).map((product) => <ProductCard key={product.id} product={product}/>)}</div> : <div className="gt-empty-state compact"><span>✦</span><h3>Your collection starts here.</h3><p>Once active products and images are added in Admin, they will appear in this space automatically.</p><Link href="/admin/products">Manage products ↗</Link></div>}
      </section>
    ) : null,
    story: config.visibility.story && config.story.enabled ? (
      <section className="gt-story-section" id="gt-story"><div className="gt-story-mark">✳</div><div><span className="gt-eyebrow">{config.story.eyebrow}</span><h2>{config.story.title}<br/><em>{config.story.highlight}</em></h2><p>{config.story.description}</p></div><Link className="gt-text-link" href="/shop">Explore the store ↗</Link></section>
    ) : null,
  };

  return (
    <main>
      {config.hero.enabled ? (
        <section className="gt-hero">
          <div className="gt-hero-copy">
            <span className="gt-eyebrow">{config.hero.eyebrow}</span>
            <h1>{config.hero.title}<br/><em>{config.hero.highlight}</em></h1>
            <p>{config.hero.description}</p>
            <div className="gt-hero-actions">
              <Link className="gt-button gt-button-primary" href={config.hero.ctaHref || "/shop"}>{config.hero.ctaLabel || "Explore the collection"} ↗</Link>
              {config.hero.secondaryLabel ? <Link className="gt-text-link" href={config.hero.secondaryHref || "/#gt-story"}>{config.hero.secondaryLabel} ↓</Link> : null}
            </div>
            <div className="gt-hero-note"><span>✦</span> {config.brand.tagline}</div>
          </div>
          <div className="gt-hero-art" aria-label="Storefront editorial photograph">
            <div className="gt-hero-image">
              {config.hero.imageUrl ? <img src={config.hero.imageUrl} alt={config.hero.title} /> : <div className="gt-image-empty"><span>ADD A HERO IMAGE</span><small>Configure this section in Admin → Storefront Setup</small></div>}
            </div>
            <div className="gt-hero-caption"><span>THE EDIT / 01</span><span>{config.brand.name}</span></div>
            <div className="gt-hero-stamp">NEW<br/>SEASON</div>
          </div>
        </section>
      ) : null}
      {config.sectionOrder.map((section) => <Fragment key={section}>{sections[section]}</Fragment>)}
    </main>
  );
}

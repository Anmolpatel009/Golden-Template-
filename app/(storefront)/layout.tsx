import type { Metadata } from "next";
import type { CSSProperties } from "react";
import "./storefront.css";
import "./storefront-config-overrides.css";
import { CartProvider } from "@/components/storefront/master-theme/cart-provider";
import { StorefrontHeader } from "@/components/storefront/master-theme/storefront-header";
import { StorefrontFooter } from "@/components/storefront/master-theme/storefront-footer";
import { getStorefrontCategories } from "@/lib/storefront/catalog";
import { getPublishedStorefrontConfig } from "@/lib/storefront/config";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getPublishedStorefrontConfig();
  return {
    title: config.seo.title || config.brand.name,
    description: config.seo.description || config.brand.tagline,
  };
}

export default async function StorefrontLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [categories, config] = await Promise.all([
    getStorefrontCategories(),
    getPublishedStorefrontConfig(),
  ]);

  const themeStyle = {
    "--gt-bg": config.colors.background,
    "--gt-paper": config.colors.paper,
    "--gt-ink": config.colors.ink,
    "--gt-muted": config.colors.muted,
    "--gt-olive": config.colors.olive,
    "--gt-teal": config.colors.teal,
    "--gt-clay": config.colors.clay,
    "--gt-gold": config.colors.gold,
    "--gt-soft": config.colors.soft,
    "--gt-pale": config.colors.pale,
    "--gt-line": config.colors.line,
  } as CSSProperties & Record<string, string>;

  return (
    <CartProvider>
      <div className="gt-storefront" style={themeStyle}>
        <StorefrontHeader categories={categories} config={config} />
        {children}
        <StorefrontFooter config={config} />
      </div>
    </CartProvider>
  );
}

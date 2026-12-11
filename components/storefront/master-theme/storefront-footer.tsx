import Link from "next/link";
import type { StorefrontConfig } from "@/lib/storefront/config-types";

export function StorefrontFooter({ config }: { config: StorefrontConfig }) {
  return (
    <footer className="gt-footer" id="gt-footer">
      <div className="gt-footer-top">
        <div>
          <Link className="gt-footer-brand" href="/">{config.brand.name}<span>{config.brand.tagline}</span></Link>
          <p>{config.footer.description || config.story.description || config.seo.description}</p>
          {config.footer.email ? <p><a href={`mailto:${config.footer.email}`}>{config.footer.email}</a></p> : null}
          {config.footer.phone ? <p><a href={`tel:${config.footer.phone.replace(/[^+0-9]/g, "")}`}>{config.footer.phone}</a></p> : null}
        </div>
        <div className="gt-footer-links">
          <div><b>Explore</b>{config.footer.showShopAll ? <Link href="/shop">Shop all</Link> : null}{config.footer.showCart ? <Link href="/cart">Your bag</Link> : null}{config.footer.customLinks.filter((item) => item.enabled).map((item, index) => <Link key={`${item.href}-${index}`} href={item.href}>{item.label}</Link>)}</div>
          <div><b>Information</b>{config.footer.showStory && config.story.enabled ? <a href="/#gt-story">Our story</a> : null}<Link href="/checkout">Checkout</Link></div>
        </div>
      </div>
      <div className="gt-footer-bottom"><span>© {new Date().getFullYear()} {config.brand.name}</span><span>{config.brand.tagline}</span></div>
    </footer>
  );
}

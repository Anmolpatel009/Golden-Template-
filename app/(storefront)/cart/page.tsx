import { CartPageClient } from "@/components/storefront/master-theme/cart-page-client";
export default function CartPage() {
  return <main className="gt-page-wrap"><div className="gt-breadcrumb"><a href="/">Home</a> / Your bag</div><section className="gt-page-heading"><span className="gt-eyebrow">YOUR SELECTION</span><h1>Your bag.</h1><p>Review the pieces you have selected.</p></section><CartPageClient/></main>;
}

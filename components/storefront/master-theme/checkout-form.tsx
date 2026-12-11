"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useCart } from "./cart-provider";

export function CheckoutForm() {
  const { items, subtotal, hydrated } = useCart();
  if (!hydrated) return <div className="gt-empty-state">Loading checkout…</div>;
  if (!items.length) return <div className="gt-empty-state"><h1>Your bag is empty</h1><Link href="/shop">Return to shop ↗</Link></div>;

  return (
    <div className="gt-checkout-layout">
      <section className="gt-checkout-form">
        <span className="gt-eyebrow">DELIVERY DETAILS</span><h1>Almost yours.</h1>
        <p className="gt-checkout-intro">The checkout layout is prepared. Order submission and payment will be connected after the current order workflow is verified against this project.</p>
        <form onSubmit={(event: FormEvent<HTMLFormElement>) => event.preventDefault()}>
          <div className="gt-form-grid"><label>First name<input autoComplete="given-name" placeholder="First name" /></label><label>Last name<input autoComplete="family-name" placeholder="Last name" /></label></div>
          <div className="gt-form-grid"><label>Email<input type="email" autoComplete="email" placeholder="you@example.com" /></label><label>Phone<input type="tel" autoComplete="tel" placeholder="Mobile number" /></label></div>
          <label>Address<input autoComplete="street-address" placeholder="House number and street" /></label>
          <div className="gt-form-grid"><label>City<input autoComplete="address-level2" placeholder="City" /></label><label>Postal code<input autoComplete="postal-code" placeholder="PIN code" /></label></div>
          <label>State<input autoComplete="address-level1" placeholder="State" /></label>
          <button className="gt-button gt-button-primary" type="button" disabled>Order placement not connected yet</button>
          <small className="gt-integration-note">This phase does not create an order, reserve inventory or charge a payment method.</small>
        </form>
      </section>
      <aside className="gt-order-summary"><span className="gt-eyebrow">YOUR ORDER</span><h2>Order summary</h2>{items.map((item) => <div className="gt-checkout-line" key={item.productId}><span>{item.name} × {item.quantity}</span><strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong></div>)}<div className="gt-summary-total"><span>Subtotal</span><strong>₹{subtotal.toLocaleString("en-IN")}</strong></div><p className="gt-integration-note">Shipping, tax and payment totals must be calculated on the server before the live checkout is enabled.</p></aside>
    </div>
  );
}

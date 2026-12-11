# Apparel Master Theme V1 — Implementation Record

## Locked visual direction

The Golden Template Apparel Master Theme takes its reference from the supplied Prakriti Maitri storefront, while removing Prakriti-specific branding, jute/bag category assumptions, sale campaigns, wedding-return-gift modules and business-specific copy.

Design tokens and layout motifs:

- Warm ivory/cream page canvas and paper surfaces.
- Sage/soft green editorial backgrounds.
- Olive green and muted terracotta/brown accents.
- Cormorant Garamond display headings with Montserrat/Lato supporting typography.
- Announcement strip, brand header and restrained navigation.
- Split editorial hero with image caption and stamp detail.
- Circular image-led category rail.
- Alternating editorial feature band.
- Bordered product cards with image zoom and quick add.
- Product detail gallery, availability, MOQ and quantity control.
- Browser-persisted cart and prepared checkout layout.
- Responsive mobile navigation, grids and layouts.

## Integration architecture

The theme is implemented as an App Router route group (`app/(storefront)`). It shares the same root Next.js application as Admin while allowing its own layout and CSS. `/admin/*` stays outside the group and keeps using the existing admin layout and authorization guard.

The theme has no merchant configuration editor in this slice. Visual tokens and generic brand copy are fixed V1 defaults. The subsequent Storefront Configuration feature can externalize these values without rewriting the route/data model.

## Data contract

The data adapter reads active records from the current Golden Template schema:

- `products`: name, slug, descriptions, product-level price, comparison price, SKU, MOQ, category references, active state and display ordering.
- `product_images`: ordered product media.
- `inventory`: quantity and reserved quantity.
- `categories`: active categories and category image.

No product catalogue rows, categories, variants, SKUs, stock or prices are seeded by this package.

## Functional status

| Area | V1 status |
|---|---|
| Home and editorial layout | Implemented |
| Dynamic active categories | Implemented |
| Dynamic active product cards | Implemented |
| Shop search/filter/sort | Implemented client-side over fetched active products |
| Category route | Implemented |
| Product details and gallery | Implemented |
| Product-level stock and MOQ | Implemented |
| Quick add / cart / quantity / remove | Implemented in browser storage |
| Checkout form presentation | Implemented |
| Order persistence and stock reservation | Deferred pending current order RPC verification |
| Online payment / COD integration | Deferred |
| Apparel size/colour variants | Deferred; current target schema has no confirmed variant model |
| Admin storefront configuration | Deferred to next phase |

## Security and data considerations

- The public Supabase client must have read policies for active product/category records and related product image/inventory rows.
- No service-role key is introduced.
- Checkout is deliberately disabled and does not create order records, reserve stock or charge payment.
- Browser cart contents are only a convenience snapshot. Any future live checkout must re-fetch products, prices and stock server-side before order creation.
- The existing order workflow, payment credentials, checkout pricing logic and RLS are not changed by this package.

## Verification performed in the package workspace

- TypeScript syntax transpilation: 18 `.ts`/`.tsx` source files checked, zero syntax diagnostics.
- Semantic TypeScript check: passed against lightweight React/Next/Supabase declaration stubs.
- Full `next build`: not run because the user's live Global Admin repository and installed `node_modules` are on their Windows PC and are not mounted in this build workspace. The consuming project build remains required after installation.

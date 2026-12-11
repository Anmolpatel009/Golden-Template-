"use client";

import { useState } from "react";
import {
  getCatalogResetPreview,
  resetCatalog,
  type CatalogResetSnapshot,
} from "../reset-actions";

const ZERO: CatalogResetSnapshot = {
  products: 0,
  categories: 0,
  subcategories: 0,
  category_banners: 0,
  storefront_nav_cards: 0,
  product_images: 0,
  inventory: 0,
  inventory_adjustments: 0,
  linked_order_items: 0,
  product_image_storage_objects: 0,
};

const COUNT_LABELS: Array<{ key: keyof CatalogResetSnapshot; label: string }> = [
  { key: "products", label: "Products" },
  { key: "categories", label: "Categories" },
  { key: "subcategories", label: "Subcategories" },
  { key: "category_banners", label: "Category banners" },
  { key: "storefront_nav_cards", label: "Catalogue-linked navigation cards" },
  { key: "product_images", label: "Product image records" },
  { key: "product_image_storage_objects", label: "Files in product-images storage" },
  { key: "inventory", label: "Inventory records" },
  { key: "inventory_adjustments", label: "Inventory adjustment records" },
  { key: "linked_order_items", label: "Historical order-item links to detach" },
];

export default function CatalogResetPanel() {
  const [snapshot, setSnapshot] = useState<CatalogResetSnapshot | null>(null);
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [warning, setWarning] = useState("");

  const hasCatalogue = Boolean(snapshot && (
    snapshot.products || snapshot.categories || snapshot.subcategories ||
    snapshot.category_banners || snapshot.storefront_nav_cards ||
    snapshot.product_images || snapshot.inventory || snapshot.inventory_adjustments ||
    snapshot.product_image_storage_objects
  ));

  async function reviewCatalogue() {
    setBusy(true);
    setError("");
    setSuccess("");
    setWarning("");
    setConfirmation("");
    try {
      const result = await getCatalogResetPreview();
      if (result.error || !result.snapshot) {
        throw new Error(result.error || "Could not load the catalogue preview.");
      }
      setSnapshot(result.snapshot);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load the catalogue preview.");
      setSnapshot(null);
    } finally {
      setBusy(false);
    }
  }

  async function clearCatalogue() {
    if (!snapshot || confirmation !== "CLEAR CATALOG") return;
    setBusy(true);
    setError("");
    setSuccess("");
    setWarning("");
    try {
      const result = await resetCatalog(confirmation, snapshot);
      if (result.error || !result.success) {
        throw new Error(result.error || "The catalogue reset did not complete.");
      }
      setSnapshot(ZERO);
      setConfirmation("");
      setWarning(result.storageWarning || "");

      const products = Number(result.deleted?.products_deleted ?? 0);
      const categories = Number(result.deleted?.categories_deleted ?? 0);
      const subcategories = Number(result.deleted?.subcategories_deleted ?? 0);
      const banners = Number(result.deleted?.category_banners_deleted ?? 0);
      const navCards = Number(result.deleted?.storefront_nav_cards_deleted ?? 0);
      const productImages = Number(result.deleted?.product_images_deleted ?? 0);
      const inventory = Number(result.deleted?.inventory_rows_deleted ?? 0);
      const adjustments = Number(result.deleted?.inventory_adjustments_deleted ?? 0);
      const preservedOrders = Number(result.deleted?.order_item_snapshots_preserved ?? 0);
      const imageFiles = Number(result.deleted?.product_image_storage_objects_deleted ?? 0);

      setSuccess(
        `Catalogue cleared: ${products} product(s), ${categories} categor${categories === 1 ? "y" : "ies"}, ` +
        `${subcategories} subcategor${subcategories === 1 ? "y" : "ies"}, ${banners} category banner(s), ` +
        `${navCards} catalogue-linked navigation card(s), ${productImages} product-image record(s), ` +
        `${imageFiles} product-image file(s), ${inventory} inventory record(s) and ${adjustments} inventory adjustment record(s) removed. ` +
        `${preservedOrders} linked historical order-item snapshot(s) detached and preserved.`,
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The catalogue reset did not complete.");
      // A failed SQL transaction makes no relational catalogue changes.
      setSnapshot(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="catalog-reset-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-red-700">Store setup utility</p>
          <h2 id="catalog-reset-title" className="mt-1 text-xl font-semibold text-gray-950">Clear existing catalogue</h2>
          <p className="mt-2 text-sm leading-6 text-gray-600">
            Remove the current product catalogue so a fresh spreadsheet can be imported into this same store.
            This clears products, categories, subcategories, their inventory and catalogue-linked presentation records.
          </p>
        </div>
        <button type="button" onClick={reviewCatalogue} disabled={busy} className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50">
          {busy && !snapshot ? "Checking…" : "Review current catalogue"}
        </button>
      </div>

      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
        Orders and their saved product name, SKU, quantity and price remain. Product links in historical order items are detached. Customer profiles, enquiries, payments, admin accounts, store branding, storefront configuration, homepage banners and sections, collection banners, theme settings and domain settings are preserved. Catalogue-linked category banners and navigation cards are removed. Only the dedicated product-images bucket is cleared; storefront-media and other buckets are untouched.
      </div>

      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div> : null}
      {success ? <div role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{success} The existing store is ready for a fresh catalogue upload.</div> : null}
      {warning ? <div role="alert" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{warning}</div> : null}

      {snapshot ? (
        <div className="mt-5 space-y-4">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {COUNT_LABELS.map((item) => (
              <div key={item.key} className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-3">
                <p className="text-xs text-gray-500">{item.label}</p>
                <p className="mt-1 text-xl font-semibold tabular-nums text-gray-950">{snapshot[item.key].toLocaleString("en-IN")}</p>
              </div>
            ))}
          </div>

          {!hasCatalogue ? (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">The catalogue is already empty. You can upload a new catalogue without changing your store configuration.</p>
          ) : (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-semibold text-red-900">Permanent catalogue reset</p>
              <p className="mt-1 text-sm leading-6 text-red-800">
                This cannot be undone. The counts above include category banners, catalogue-linked navigation cards and files in the product-images bucket.
                Type <strong>CLEAR CATALOG</strong> exactly to confirm. The database schema and unrelated store data will remain.
              </p>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input aria-label="Type CLEAR CATALOG to confirm" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} disabled={busy} placeholder="Type CLEAR CATALOG" className="min-w-0 flex-1 rounded-lg border border-red-300 bg-white px-3 py-2.5 text-sm text-gray-950 outline-none focus:border-red-600" />
                <button type="button" onClick={clearCatalogue} disabled={busy || confirmation !== "CLEAR CATALOG"} className="rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-40">{busy ? "Clearing catalogue…" : "Clear catalogue now"}</button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";
import { getInventoryHistory, getInventoryProduct } from "@/lib/admin/inventory/queries";
import { adjustInventory, initializeInventoryRecord, updateLowStockThreshold } from "@/app/admin/inventory/actions";

type Props = {
  params: Promise<{ productId: string }>;
  searchParams: Promise<{ error?: string; adjusted?: string; threshold?: string; initialized?: string }>;
};

const quantityFormat = new Intl.NumberFormat("en-IN");
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

function statusLabel(available: number, reserved: number, onHand: number, threshold: number): { label: string; className: string } {
  if (reserved > onHand) return { label: "Reserved exceeds on-hand", className: "bg-red-100 text-red-800" };
  if (available <= 0) return { label: "Out of stock", className: "bg-rose-50 text-rose-700" };
  if (available <= threshold) return { label: "Low stock", className: "bg-amber-50 text-amber-800" };
  return { label: "Healthy", className: "bg-emerald-50 text-emerald-700" };
}

export default async function InventoryProductPage({ params, searchParams }: Props) {
  const user = await getAdminUser();
  if (!user) redirect("/login?next=%2Fadmin%2Finventory");

  const [{ productId }, query] = await Promise.all([params, searchParams]);
  const product = await getInventoryProduct(productId);
  if (!product) notFound();
  const inventory = product.inventory;
  const history = inventory ? await getInventoryHistory(productId) : [];
  const onHand = inventory?.quantity ?? 0;
  const reserved = inventory?.reserved_quantity ?? 0;
  const available = Math.max(0, onHand - reserved);
  const threshold = inventory?.low_stock_threshold ?? 10;
  const status = inventory ? statusLabel(available, reserved, onHand, threshold) : null;

  return (
    <main className="mx-auto max-w-5xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/admin/inventory" className="text-sm font-medium text-gray-500 hover:text-gray-900">← Back to inventory</Link>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-950">{product.name}</h1>
          <p className="mt-1 text-sm text-gray-600">{product.sku ? `SKU: ${product.sku}` : "No SKU"}{product.category_name ? ` · ${product.category_name}` : ""}</p>
        </div>
        <Link href="/admin/products" className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Product catalogue</Link>
      </header>

      {query.error ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{query.error}</div> : null}
      {query.adjusted === "1" ? <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Stock adjustment saved and added to history.</div> : null}
      {query.threshold === "1" ? <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Low-stock threshold updated.</div> : null}
      {query.initialized === "1" ? <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Inventory record initialized with zero stock.</div> : null}

      {!inventory ? (
        <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-6">
          <h2 className="font-semibold text-amber-950">Inventory record missing</h2>
          <p className="mt-2 text-sm text-amber-900">This product does not currently have an inventory row. Initialize it at zero stock before making adjustments. No quantity or adjustment history will be fabricated.</p>
          <form action={initializeInventoryRecord} className="mt-5"><input type="hidden" name="product_id" value={productId} /><button type="submit" className="rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800">Initialize inventory record</button></form>
        </section>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Stock quantities">
            <div className="rounded-xl border border-gray-200 bg-white p-5"><p className="text-sm text-gray-500">On hand</p><p className="mt-2 text-3xl font-semibold tabular-nums">{quantityFormat.format(onHand)}</p><p className="mt-1 text-xs text-gray-500">Total physical stock recorded</p></div>
            <div className="rounded-xl border border-gray-200 bg-white p-5"><p className="text-sm text-gray-500">Reserved</p><p className="mt-2 text-3xl font-semibold tabular-nums">{quantityFormat.format(reserved)}</p><p className="mt-1 text-xs text-gray-500">Units committed to orders</p></div>
            <div className="rounded-xl border border-gray-200 bg-white p-5"><p className="text-sm text-gray-500">Available</p><p className="mt-2 text-3xl font-semibold tabular-nums">{quantityFormat.format(available)}</p><p className="mt-1 text-xs text-gray-500">On hand minus reserved</p></div>
            <div className="rounded-xl border border-gray-200 bg-white p-5"><p className="text-sm text-gray-500">Stock state</p><p className="mt-3"><span className={`rounded-full px-3 py-1.5 text-sm font-medium ${status?.className}`}>{status?.label}</span></p><p className="mt-2 text-xs text-gray-500">Threshold: {quantityFormat.format(threshold)}</p></div>
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-gray-950">Adjust stock</h2>
              <p className="mt-1 text-sm text-gray-600">Use a positive number to add stock and a negative number to remove stock. Every adjustment requires a reason and is recorded.</p>
              <form action={adjustInventory} className="mt-5 space-y-4">
                <input type="hidden" name="product_id" value={productId} />
                <label className="block text-sm font-medium text-gray-700">Quantity change<input name="quantity_change" type="number" step="1" required placeholder="e.g. 25 or -4" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal" /></label>
                <label className="block text-sm font-medium text-gray-700">Reason<input name="reason" type="text" required maxLength={500} placeholder="e.g. New stock received" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal" /></label>
                <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">Current stock: <strong className="text-gray-900">{onHand}</strong> · Reserved: <strong className="text-gray-900">{reserved}</strong> · Available: <strong className="text-gray-900">{available}</strong></div>
                <button type="submit" className="rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800">Save adjustment</button>
              </form>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-gray-950">Low-stock alert threshold</h2>
              <p className="mt-1 text-sm text-gray-600">The catalogue marks stock as low when available quantity is at or below this value. This does not change the stock quantity.</p>
              <form action={updateLowStockThreshold} className="mt-5 space-y-4">
                <input type="hidden" name="product_id" value={productId} />
                <label className="block text-sm font-medium text-gray-700">Alert when available stock is at or below<input name="low_stock_threshold" type="number" min="0" max="2147483647" step="1" required defaultValue={threshold} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal" /></label>
                <button type="submit" className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50">Save threshold</button>
              </form>
              <p className="mt-5 text-xs text-gray-500">Last stock update: {inventory.updated_at ? dateFormat.format(new Date(inventory.updated_at)) : "Not available"}</p>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="border-b border-gray-200 px-5 py-4"><h2 className="font-semibold text-gray-950">Stock adjustment history</h2><p className="mt-1 text-xs text-gray-500">Most recent 100 adjustments. Threshold changes are not stock movements and are not listed here.</p></div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3 font-semibold">Date</th><th className="px-5 py-3 font-semibold">Change</th><th className="px-5 py-3 font-semibold">Before → after</th><th className="px-5 py-3 font-semibold">Reason</th><th className="px-5 py-3 font-semibold">Admin ID</th></tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {history.map((entry) => <tr key={entry.id}><td className="whitespace-nowrap px-5 py-4 text-gray-600">{dateFormat.format(new Date(entry.created_at))}</td><td className={`px-5 py-4 font-semibold tabular-nums ${entry.quantity_change > 0 ? "text-emerald-700" : "text-rose-700"}`}>{entry.quantity_change > 0 ? "+" : ""}{entry.quantity_change}</td><td className="px-5 py-4 tabular-nums text-gray-700">{entry.quantity_before} → {entry.quantity_after}</td><td className="px-5 py-4 text-gray-700">{entry.reason}</td><td className="px-5 py-4 font-mono text-xs text-gray-500">{entry.created_by ? `${entry.created_by.slice(0, 8)}…` : "—"}</td></tr>)}
                  {history.length === 0 ? <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-gray-500">No stock adjustments have been recorded for this product.</td></tr> : null}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";
import { getAdminInventory, type InventoryStatus } from "@/lib/admin/inventory/queries";

type SearchParams = {
  search?: string;
  category?: string;
  status?: string;
  page?: string;
  error?: string;
};

type Props = { searchParams: Promise<SearchParams> };

const STATUS_LABELS: Record<InventoryStatus, string> = {
  all: "All stock states",
  healthy: "Healthy",
  low: "Low stock",
  out: "Out of stock",
  missing: "Missing inventory record",
  "over-reserved": "Reserved exceeds on-hand",
};

function pageHref(params: SearchParams, page: number): string {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.category) query.set("category", params.category);
  if (params.status && params.status !== "all") query.set("status", params.status);
  query.set("page", String(page));
  return `/admin/inventory?${query.toString()}`;
}

function statusClass(status: InventoryStatus): string {
  if (status === "healthy") return "bg-emerald-50 text-emerald-700";
  if (status === "low") return "bg-amber-50 text-amber-800";
  if (status === "out") return "bg-rose-50 text-rose-700";
  if (status === "over-reserved") return "bg-red-100 text-red-800";
  if (status === "missing") return "bg-gray-100 text-gray-700";
  return "bg-gray-100 text-gray-700";
}

export default async function InventoryPage({ searchParams }: Props) {
  const user = await getAdminUser();
  if (!user) redirect("/login?next=%2Fadmin%2Finventory");

  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search.trim().slice(0, 100) : "";
  const category = typeof params.category === "string" ? params.category : "";
  const status = (Object.keys(STATUS_LABELS).includes(params.status ?? "") ? params.status : "all") as InventoryStatus;
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const result = await getAdminInventory({ search, categoryId: category, status, page, pageSize: 25 });
  const first = result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const last = Math.min(result.page * result.pageSize, result.total);

  return (
    <main className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-500">Stock control</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-gray-950">Inventory</h1>
          <p className="mt-2 text-sm text-gray-600">Monitor on-hand, reserved and available quantities. Record every stock adjustment with a reason.</p>
        </div>
        <Link href="/admin/products" className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">← Products</Link>
      </header>

      {params.error ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{params.error}</div> : null}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5" aria-label="Inventory summary">
        <div className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-sm text-gray-500">Products</p><p className="mt-2 text-2xl font-semibold tabular-nums">{result.summary.totalProducts.toLocaleString("en-IN")}</p><p className="mt-1 text-xs text-gray-500">All catalogue products</p></div>
        <div className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-sm text-gray-500">Tracked</p><p className="mt-2 text-2xl font-semibold tabular-nums">{result.summary.trackedProducts.toLocaleString("en-IN")}</p><p className="mt-1 text-xs text-gray-500">With inventory records</p></div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4"><p className="text-sm text-amber-800">Low stock</p><p className="mt-2 text-2xl font-semibold tabular-nums text-amber-900">{result.summary.lowStock.toLocaleString("en-IN")}</p><p className="mt-1 text-xs text-amber-800">Above zero, at/below threshold</p></div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4"><p className="text-sm text-rose-800">Out of stock</p><p className="mt-2 text-2xl font-semibold tabular-nums text-rose-900">{result.summary.outOfStock.toLocaleString("en-IN")}</p><p className="mt-1 text-xs text-rose-800">No available units</p></div>
        <div className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-sm text-gray-500">Needs attention</p><p className="mt-2 text-2xl font-semibold tabular-nums">{(result.summary.missingRecords + result.summary.overReserved).toLocaleString("en-IN")}</p><p className="mt-1 text-xs text-gray-500">Missing or over-reserved</p></div>
      </section>

      <form method="get" action="/admin/inventory" className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 md:grid-cols-[minmax(220px,2fr)_1fr_1fr_auto] md:items-end">
        <label className="block text-sm font-medium text-gray-700">Search product<input name="search" type="search" defaultValue={search} maxLength={100} placeholder="Product name or SKU" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" /></label>
        <label className="block text-sm font-medium text-gray-700">Category<select name="category" defaultValue={category} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-normal"><option value="">All categories</option>{result.categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label className="block text-sm font-medium text-gray-700">Stock state<select name="status" defaultValue={status} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-normal">{Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <div className="flex gap-2"><button type="submit" className="rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800">Filter</button><Link href="/admin/inventory" className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Clear</Link></div>
      </form>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4"><div><h2 className="font-semibold text-gray-950">Stock overview</h2><p className="mt-1 text-xs text-gray-500">Showing {first.toLocaleString("en-IN")}–{last.toLocaleString("en-IN")} of {result.total.toLocaleString("en-IN")}</p></div><span className="text-xs text-gray-500">Available = on-hand − reserved</span></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3 font-semibold">Product</th><th className="px-5 py-3 font-semibold">Category</th><th className="px-5 py-3 font-semibold">On hand</th><th className="px-5 py-3 font-semibold">Reserved</th><th className="px-5 py-3 font-semibold">Available</th><th className="px-5 py-3 font-semibold">Threshold</th><th className="px-5 py-3 font-semibold">Stock state</th><th className="px-5 py-3 font-semibold">Action</th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {result.rows.map((row) => {
                const inventory = row.inventory;
                const onHand = inventory?.quantity ?? null;
                const reserved = inventory?.reserved_quantity ?? null;
                const available = row.available_stock;
                return <tr key={row.id} className="hover:bg-gray-50/70">
                  <td className="px-5 py-4"><p className="font-medium text-gray-950">{row.name}</p><p className="mt-0.5 text-xs text-gray-500">{row.sku || "No SKU"}{row.is_active ? "" : " · Inactive product"}</p></td>
                  <td className="px-5 py-4 text-gray-700">{row.category_name ?? "Uncategorised"}</td>
                  <td className="px-5 py-4 tabular-nums">{onHand === null ? "—" : onHand.toLocaleString("en-IN")}</td>
                  <td className="px-5 py-4 tabular-nums text-gray-600">{reserved === null ? "—" : reserved.toLocaleString("en-IN")}</td>
                  <td className="px-5 py-4 tabular-nums font-medium">{available === null ? "—" : available.toLocaleString("en-IN")}</td>
                  <td className="px-5 py-4 tabular-nums text-gray-600">{inventory?.low_stock_threshold ?? "—"}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(row.status)}`}>{STATUS_LABELS[row.status]}</span></td>
                  <td className="px-5 py-4"><Link href={`/admin/inventory/${row.id}`} className="font-medium text-gray-900 underline underline-offset-2 hover:text-gray-600">Manage stock</Link></td>
                </tr>;
              })}
              {result.rows.length === 0 ? <tr><td colSpan={8} className="px-5 py-14 text-center"><p className="font-medium text-gray-900">No inventory results</p><p className="mt-1 text-sm text-gray-500">Try changing the search or stock filters.</p></td></tr> : null}
            </tbody>
          </table>
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-4"><p className="text-xs text-gray-500">Page {result.page} of {result.totalPages}</p><div className="flex gap-2"><Link aria-disabled={result.page <= 1} tabIndex={result.page <= 1 ? -1 : 0} className={`rounded-lg border px-3 py-2 text-sm ${result.page <= 1 ? "pointer-events-none border-gray-100 text-gray-300" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`} href={pageHref(params, Math.max(1, result.page - 1))}>Previous</Link><Link aria-disabled={result.page >= result.totalPages} tabIndex={result.page >= result.totalPages ? -1 : 0} className={`rounded-lg border px-3 py-2 text-sm ${result.page >= result.totalPages ? "pointer-events-none border-gray-100 text-gray-300" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`} href={pageHref(params, Math.min(result.totalPages, result.page + 1))}>Next</Link></div></footer>
      </section>
      <p className="text-xs text-gray-500">Stock changes are written through the database adjustment function and recorded in inventory history. Direct quantity editing is intentionally not available here.</p>
    </main>
  );
}

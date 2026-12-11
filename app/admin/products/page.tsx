import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";
import { getAdminCategories, getAdminProducts, getAdminSubcategories } from "@/lib/admin/products/queries";

type SearchParams = {
  search?: string;
  category?: string;
  subcategory?: string;
  status?: string;
  page?: string;
  created?: string;
};

type Props = { searchParams: Promise<SearchParams> };

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function pageHref(params: SearchParams, page: number): string {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.category) query.set("category", params.category);
  if (params.subcategory) query.set("subcategory", params.subcategory);
  if (params.status && params.status !== "all") query.set("status", params.status);
  query.set("page", String(page));
  return `/admin/products?${query.toString()}`;
}

function getInventory(value: unknown) {
  if (Array.isArray(value)) return value[0] ?? null;
  return value && typeof value === "object" ? value as Record<string, unknown> : null;
}

function getFirstImage(value: unknown): string | null {
  const images = Array.isArray(value) ? value : [];
  const sorted = [...images].sort((a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0));
  return typeof sorted[0]?.image_url === "string" ? sorted[0].image_url : null;
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

export default async function ProductsPage({ searchParams }: Props) {
  const user = await getAdminUser();
  if (!user) redirect("/login?next=%2Fadmin%2Fproducts");

  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search.trim().slice(0, 100) : "";
  const categoryCandidate = typeof params.category === "string" ? params.category : "";
  const subcategoryCandidate = typeof params.subcategory === "string" ? params.subcategory : "";
  const categoryId = isUuid(categoryCandidate) ? categoryCandidate : "";
  const subcategoryId = isUuid(subcategoryCandidate) ? subcategoryCandidate : "";
  const status = params.status === "active" || params.status === "inactive" ? params.status : "all";
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [result, categories, subcategories] = await Promise.all([
    getAdminProducts({ search, categoryId, subcategoryId, status, page, pageSize: 25 }),
    getAdminCategories(),
    getAdminSubcategories(),
  ]);

  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const subcategoryNames = new Map(subcategories.map((subcategory) => [subcategory.id, subcategory.name]));
  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));

  return (
    <main className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-500">Catalogue management</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-gray-950">Products</h1>
          <p className="mt-2 text-sm text-gray-600">Manage product information, categories, pricing, stock and publication status.</p>
        </div>
        <div className="flex gap-2"><Link href="/admin/inventory" className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Inventory</Link><Link href="/admin/catalog-upload" className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Catalog upload</Link><Link href="/admin/categories" className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Manage categories</Link><Link href="/admin/products/new" className="inline-flex items-center rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800">Ã¯Â¼â€¹ Add product</Link></div>
      </header>

      {params.created === "1" ? (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Product created successfully.</div>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Catalogue overview">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Matching products</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-gray-950">{result.total.toLocaleString("en-IN")}</p>
          <p className="mt-1 text-xs text-gray-500">Based on current filters</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Categories</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-gray-950">{categories.length.toLocaleString("en-IN")}</p>
          <p className="mt-1 text-xs text-gray-500">Active and inactive</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Subcategories</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-gray-950">{subcategories.length.toLocaleString("en-IN")}</p>
          <p className="mt-1 text-xs text-gray-500">Across all categories</p>
        </div>
      </section>

      <form method="get" action="/admin/products" className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 md:grid-cols-[minmax(220px,2fr)_1fr_1fr_1fr_auto] md:items-end">
        <label className="block text-sm font-medium text-gray-700">
          Search
          <input name="search" type="search" defaultValue={search} maxLength={100} placeholder="Product name or SKU" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" />
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Category
          <select name="category" defaultValue={categoryId} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-gray-900">
            <option value="">All categories</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}{category.is_active ? "" : " (inactive)"}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Subcategory
          <select name="subcategory" defaultValue={subcategoryId} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-gray-900">
            <option value="">All subcategories</option>
            {subcategories.map((subcategory) => <option key={subcategory.id} value={subcategory.id}>{subcategory.name}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Status
          <select name="status" defaultValue={status} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-gray-900">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <div className="flex gap-2">
          <button type="submit" className="rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800">Filter</button>
          <Link href="/admin/products" className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Clear</Link>
        </div>
      </form>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-950">Product catalogue</h2>
            <p className="mt-1 text-xs text-gray-500">Showing {result.total === 0 ? 0 : (page - 1) * result.pageSize + 1}Ã¢â‚¬â€œ{Math.min(page * result.pageSize, result.total)} of {result.total.toLocaleString("en-IN")}</p>
          </div>
          <span className="text-xs text-gray-500">Sorted by global merchandising order</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold">SKU</th>
                <th className="px-5 py-3 font-semibold">Price</th>
                <th className="px-5 py-3 font-semibold">Available stock</th>
                <th className="px-5 py-3 font-semibold">MOQ</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {result.products.map((product) => {
                const inventory = getInventory(product.inventory);
                const quantity = Number(inventory?.quantity ?? 0);
                const reserved = Number(inventory?.reserved_quantity ?? 0);
                const available = Math.max(0, quantity - reserved);
                const threshold = Number(inventory?.low_stock_threshold ?? 0);
                const imageUrl = getFirstImage(product.product_images);
                const lowStock = available <= threshold;
                return (
                  <tr key={product.id} className="align-middle hover:bg-gray-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {imageUrl ? <img src={imageUrl} alt="" className="h-12 w-12 rounded-lg border border-gray-200 object-cover" /> : <div aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 text-xs text-gray-400">Image</div>}
                        <div className="min-w-0">
                          <p className="font-medium text-gray-950">{product.name}</p>
                          <p className="mt-0.5 max-w-xs truncate text-xs text-gray-500">/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-700">
                      <div>{product.category_id ? categoryNames.get(product.category_id) ?? "Ã¢â‚¬â€" : "Ã¢â‚¬â€"}</div>
                      {product.subcategory_id ? <div className="mt-0.5 text-xs text-gray-500">{subcategoryNames.get(product.subcategory_id) ?? ""}</div> : null}
                    </td>
                    <td className="px-5 py-4 text-gray-600">{product.sku || "Ã¢â‚¬â€"}</td>
                    <td className="px-5 py-4 font-medium tabular-nums text-gray-900">{inr.format(Number(product.price ?? 0))}</td>
                    <td className="px-5 py-4">
                      <span className={lowStock ? "font-semibold text-amber-700" : "text-gray-800"}>{available.toLocaleString("en-IN")}</span>
                      {reserved > 0 ? <p className="mt-0.5 text-xs text-gray-500">{reserved} reserved</p> : null}
                    </td>
                    <td className="px-5 py-4 text-gray-700">{Number(product.minimum_order_quantity ?? 1)}</td>
                    <td className="px-5 py-4"><span className={product.is_active ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700" : "rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600"}>{product.is_active ? "Active" : "Inactive"}</span></td>
                  </tr>
                );
              })}
              {result.products.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-14 text-center"><p className="font-medium text-gray-900">No products found</p><p className="mt-1 text-sm text-gray-500">Change your filters or add the first product.</p><Link href="/admin/products/new" className="mt-4 inline-flex rounded-lg bg-gray-950 px-4 py-2 text-sm font-semibold text-white">Add product</Link></td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-4">
          <p className="text-xs text-gray-500">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <Link aria-disabled={page <= 1} tabIndex={page <= 1 ? -1 : 0} className={`rounded-lg border px-3 py-2 text-sm ${page <= 1 ? "pointer-events-none border-gray-100 text-gray-300" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`} href={pageHref(params, Math.max(1, page - 1))}>Previous</Link>
            <Link aria-disabled={page >= totalPages} tabIndex={page >= totalPages ? -1 : 0} className={`rounded-lg border px-3 py-2 text-sm ${page >= totalPages ? "pointer-events-none border-gray-100 text-gray-300" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`} href={pageHref(params, Math.min(totalPages, page + 1))}>Next</Link>
          </div>
        </footer>
      </section>

      <p className="text-xs text-gray-500">This first implementation slice covers the protected catalogue, search, filters, pagination and atomic product creation. Editing, image management and drag-and-drop ordering are the next implementation slice.</p>
    </main>
  );
}

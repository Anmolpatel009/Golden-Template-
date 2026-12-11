import Link from "next/link";
import { getAdminCategories, getAdminSubcategories } from "@/lib/admin/categories/queries";

type Props = { searchParams: Promise<{ search?: string; status?: string; error?: string; created?: string; updated?: string }> };

export default async function CategoriesPage({ searchParams }: Props) {
  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search.trim().slice(0, 100) : "";
  const status = params.status === "active" || params.status === "inactive" ? params.status : "all";
  const [categories, subcategories] = await Promise.all([
    getAdminCategories({ search, status }),
    getAdminSubcategories(),
  ]);

  const grouped = new Map<string, typeof subcategories>();
  for (const subcategory of subcategories) {
    const current = grouped.get(subcategory.category_id) ?? [];
    current.push(subcategory);
    grouped.set(subcategory.category_id, current);
  }

  const allCategories = await getAdminCategories();
  const activeCount = allCategories.filter((category) => category.is_active).length;
  const activeSubcategoryCount = subcategories.filter((subcategory) => subcategory.is_active).length;

  return (
    <main className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-500">Catalogue structure</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-gray-950">Categories</h1>
          <p className="mt-2 max-w-2xl text-sm text-gray-600">Organize products into categories and subcategories. Deactivate records to preserve existing product references.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products" className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Products</Link>
          <Link href="/admin/categories/new" className="rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800">＋ Add category</Link>
        </div>
      </header>

      {params.error ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{params.error}</div> : null}
      {params.created === "1" ? <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Category created successfully.</div> : null}
      {params.updated === "1" ? <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Category updated successfully.</div> : null}

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Category overview">
        <div className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-sm text-gray-500">Total categories</p><p className="mt-2 text-2xl font-semibold tabular-nums text-gray-950">{allCategories.length}</p></div>
        <div className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-sm text-gray-500">Active categories</p><p className="mt-2 text-2xl font-semibold tabular-nums text-gray-950">{activeCount}</p></div>
        <div className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-sm text-gray-500">Active subcategories</p><p className="mt-2 text-2xl font-semibold tabular-nums text-gray-950">{activeSubcategoryCount}</p></div>
      </section>

      <form method="get" action="/admin/categories" className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-[minmax(220px,1fr)_220px_auto] sm:items-end">
        <label className="block text-sm font-medium text-gray-700">Search categories<input name="search" type="search" maxLength={100} defaultValue={search} placeholder="Name or slug" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" /></label>
        <label className="block text-sm font-medium text-gray-700">Status<select name="status" defaultValue={status} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-gray-900"><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
        <div className="flex gap-2"><button type="submit" className="rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white">Filter</button><Link href="/admin/categories" className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700">Clear</Link></div>
      </form>

      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="font-semibold text-gray-950">Category catalogue</h2><span className="text-xs text-gray-500">{categories.length} categories shown</span></div>
        {categories.map((category) => {
          const children = grouped.get(category.id) ?? [];
          return (
            <article key={category.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              <div className="flex flex-wrap items-start justify-between gap-4 p-5">
                <div className="flex min-w-0 items-start gap-4">
                  {category.image_url ? <img src={category.image_url} alt="" className="h-16 w-16 rounded-lg border border-gray-200 object-cover" /> : <div aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 text-xs text-gray-400">No image</div>}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-gray-950">{category.name}</h3><span className={category.is_active ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700" : "rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600"}>{category.is_active ? "Active" : "Inactive"}</span></div>
                    <p className="mt-1 text-xs text-gray-500">/{category.slug}</p>
                    {category.description ? <p className="mt-2 max-w-2xl text-sm text-gray-600">{category.description}</p> : null}
                    <p className="mt-2 text-xs text-gray-500">{children.length} subcategories · <Link href={`/admin/products?category=${category.id}`} className="font-medium text-gray-700 underline">View products</Link></p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2"><Link href={`/admin/categories/${category.id}/subcategories/new`} className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">＋ Subcategory</Link><Link href={`/admin/categories/${category.id}`} className="rounded-lg bg-gray-950 px-3 py-2 text-sm font-semibold text-white hover:bg-gray-800">Manage</Link></div>
              </div>
              {children.length ? <div className="border-t border-gray-100 bg-gray-50/70 px-5 py-3"><div className="flex flex-wrap gap-2">{children.map((child) => <Link key={child.id} href={`/admin/categories/${category.id}/subcategories/${child.id}`} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 hover:border-gray-400"><span>{child.name}</span><span className={child.is_active ? "text-xs text-emerald-700" : "text-xs text-gray-400"}>{child.is_active ? "Active" : "Inactive"}</span></Link>)}</div></div> : <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">No subcategories yet.</div>}
            </article>
          );
        })}
        {categories.length === 0 ? <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-14 text-center"><p className="font-medium text-gray-900">No categories found</p><p className="mt-1 text-sm text-gray-500">Adjust the filters or create your first category.</p><Link href="/admin/categories/new" className="mt-4 inline-flex rounded-lg bg-gray-950 px-4 py-2 text-sm font-semibold text-white">Add category</Link></div> : null}
      </section>
    </main>
  );
}

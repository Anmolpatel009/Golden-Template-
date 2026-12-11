import Link from "next/link";
import { notFound } from "next/navigation";
import CategoryForm from "@/app/admin/categories/_components/category-form";
import { getAdminCategory, getAdminSubcategories } from "@/lib/admin/categories/queries";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; subcategoryCreated?: string; subcategoryUpdated?: string }> };

export default async function EditCategoryPage({ params, searchParams }: Props) {
  const { id } = await params;
  const query = await searchParams;
  const [category, subcategories] = await Promise.all([getAdminCategory(id), getAdminSubcategories(id)]);
  if (!category) notFound();

  return (
    <main className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
      <div><Link href="/admin/categories" className="text-sm font-medium text-gray-600 underline">← Categories</Link><h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-950">Manage category</h1><p className="mt-2 text-sm text-gray-600">Update category details and manage its subcategories.</p></div>
      {query.error ? <div role="alert" className="max-w-3xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{query.error}</div> : null}
      {query.subcategoryCreated === "1" ? <div role="status" className="max-w-3xl rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Subcategory created successfully.</div> : null}
      {query.subcategoryUpdated === "1" ? <div role="status" className="max-w-3xl rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Subcategory updated successfully.</div> : null}
      <section className="space-y-3"><h2 className="font-semibold text-gray-950">Category details</h2><CategoryForm category={category} /></section>
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-gray-950">Subcategories</h2><p className="mt-1 text-sm text-gray-600">Each subcategory belongs to this category.</p></div><Link href={`/admin/categories/${id}/subcategories/new`} className="rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800">＋ Add subcategory</Link></div>
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          {subcategories.length ? <div className="divide-y divide-gray-100">{subcategories.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="font-medium text-gray-950">{item.name}</p><p className="mt-1 text-xs text-gray-500">/{item.slug} · Position {item.display_order}</p></div><div className="flex items-center gap-3"><span className={item.is_active ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700" : "rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600"}>{item.is_active ? "Active" : "Inactive"}</span><Link href={`/admin/categories/${id}/subcategories/${item.id}`} className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Edit</Link></div></div>)}</div> : <div className="px-5 py-12 text-center"><p className="font-medium text-gray-900">No subcategories yet</p><p className="mt-1 text-sm text-gray-500">Add a subcategory to organize this category further.</p></div>}
        </div>
      </section>
    </main>
  );
}

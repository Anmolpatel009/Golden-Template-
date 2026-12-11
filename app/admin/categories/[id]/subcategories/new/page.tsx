import Link from "next/link";
import { notFound } from "next/navigation";
import SubcategoryForm from "@/app/admin/categories/_components/subcategory-form";
import { getAdminCategory } from "@/lib/admin/categories/queries";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> };

export default async function NewSubcategoryPage({ params, searchParams }: Props) {
  const { id } = await params;
  const query = await searchParams;
  const category = await getAdminCategory(id);
  if (!category) notFound();

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div><Link href={`/admin/categories/${id}`} className="text-sm font-medium text-gray-600 underline">← {category.name}</Link><h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-950">Add subcategory</h1><p className="mt-2 text-sm text-gray-600">New subcategories are attached to {category.name}.</p></div>
      {query.error ? <div role="alert" className="max-w-3xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{query.error}</div> : null}
      {!category.is_active ? <div className="max-w-3xl rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">This parent category is inactive. The subcategory will not make the category visible in the storefront.</div> : null}
      <SubcategoryForm categoryId={id} />
    </main>
  );
}

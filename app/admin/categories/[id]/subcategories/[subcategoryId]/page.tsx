import Link from "next/link";
import { notFound } from "next/navigation";
import SubcategoryForm from "@/app/admin/categories/_components/subcategory-form";
import { getAdminCategory, getAdminSubcategory } from "@/lib/admin/categories/queries";

type Props = { params: Promise<{ id: string; subcategoryId: string }>; searchParams: Promise<{ error?: string }> };

export default async function EditSubcategoryPage({ params, searchParams }: Props) {
  const { id, subcategoryId } = await params;
  const query = await searchParams;
  const [category, subcategory] = await Promise.all([
    getAdminCategory(id),
    getAdminSubcategory(id, subcategoryId),
  ]);
  if (!category || !subcategory) notFound();

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div><Link href={`/admin/categories/${id}`} className="text-sm font-medium text-gray-600 underline">← {category.name}</Link><h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-950">Edit subcategory</h1><p className="mt-2 text-sm text-gray-600">Update this subcategory without changing its parent category.</p></div>
      {query.error ? <div role="alert" className="max-w-3xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{query.error}</div> : null}
      <SubcategoryForm categoryId={id} subcategory={subcategory} />
    </main>
  );
}

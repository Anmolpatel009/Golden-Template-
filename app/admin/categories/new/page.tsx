import Link from "next/link";
import CategoryForm from "@/app/admin/categories/_components/category-form";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function NewCategoryPage({ searchParams }: Props) {
  const params = await searchParams;
  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div><Link href="/admin/categories" className="text-sm font-medium text-gray-600 underline">← Categories</Link><h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-950">Add category</h1><p className="mt-2 text-sm text-gray-600">Create a category that products can be assigned to.</p></div>
      {params.error ? <div role="alert" className="max-w-3xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{params.error}</div> : null}
      <CategoryForm />
    </main>
  );
}

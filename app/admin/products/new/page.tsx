import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";
import { createProduct } from "@/app/admin/products/actions";
import { getAdminCategories, getAdminSubcategories } from "@/lib/admin/products/queries";
import ProductCreateForm from "@/app/admin/products/_components/product-create-form";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function NewProductPage({ searchParams }: Props) {
  const user = await getAdminUser();
  if (!user) redirect("/login?next=%2Fadmin%2Fproducts%2Fnew");

  const params = await searchParams;
  const [categories, subcategories] = await Promise.all([
    getAdminCategories(),
    getAdminSubcategories(),
  ]);

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/admin/products" className="text-sm font-medium text-gray-500 hover:text-gray-900">← Back to products</Link>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-gray-950">Add product</h1>
          <p className="mt-1 text-sm text-gray-500">Create a product and its initial inventory in one save.</p>
        </div>
      </div>
      {params.error ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{params.error}</div>
      ) : null}
      <ProductCreateForm categories={categories} subcategories={subcategories} action={createProduct} />
      <p className="text-xs text-gray-500">Product image uploads and editing are the next implementation slice; this form currently creates the product record and its inventory.</p>
    </main>
  );
}

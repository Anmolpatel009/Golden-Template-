import Link from "next/link";
import CatalogUploadStudio from "./_components/catalog-upload-studio";
import CatalogResetPanel from "./_components/catalog-reset-panel";

export const metadata = { title: "Catalog Upload | Admin" };

export default function CatalogUploadPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-500">Catalogue management</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-gray-950">Catalog upload</h1>
          <p className="mt-2 max-w-3xl text-sm text-gray-600">Import supplier catalogues from Excel or CSV. Map unfamiliar columns, correct rows, review validation and confirm before any products are created.</p>
        </div>
        <Link href="/admin/products" className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">← Back to products</Link>
      </header>
      <CatalogResetPanel />
      <CatalogUploadStudio />
      <section className="grid gap-3 md:grid-cols-3" aria-label="Import safeguards">
        <div className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-sm font-semibold text-gray-950">Preview before import</p><p className="mt-1 text-sm text-gray-600">Uploading and mapping never writes to your product database.</p></div>
        <div className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-sm font-semibold text-gray-950">No silent overwrites</p><p className="mt-1 text-sm text-gray-600">Existing SKUs and duplicates are flagged. This importer only creates new products.</p></div>
        <div className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-sm font-semibold text-gray-950">Row-level results</p><p className="mt-1 text-sm text-gray-600">Each product and its inventory are created together. Failed rows are reported separately.</p></div>
      </section>
    </main>
  );
}

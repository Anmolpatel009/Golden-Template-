"use client";

import { useMemo, useState } from "react";

type Category = { id: string; name: string; is_active: boolean };
type Subcategory = { id: string; category_id: string; name: string; is_active: boolean };
type FormAction = (formData: FormData) => void | Promise<void>;

type Props = {
  categories: Category[];
  subcategories: Subcategory[];
  action: FormAction;
};

function toSlug(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function ProductCreateForm({ categories, subcategories, action }: Props) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");

  const activeCategories = useMemo(
    () => categories.filter((category) => category.is_active),
    [categories],
  );
  const availableSubcategories = useMemo(
    () => subcategories.filter(
      (subcategory) => subcategory.is_active && subcategory.category_id === categoryId,
    ),
    [categoryId, subcategories],
  );

  return (
    <form action={action} className="space-y-6">
      <section className="grid gap-5 rounded-xl border border-gray-200 bg-white p-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <h2 className="text-base font-semibold text-gray-900">Product details</h2>
          <p className="mt-1 text-sm text-gray-500">Add the information customers will see in the catalogue.</p>
        </div>
        <label className="block text-sm font-medium text-gray-700">
          Product name <span className="text-red-600">*</span>
          <input name="name" required maxLength={180} value={name}
            onChange={(event) => {
              const next = event.target.value;
              setName(next);
              if (!slugEdited) setSlug(toSlug(next));
            }}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" />
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Product slug <span className="text-red-600">*</span>
          <input name="slug" required maxLength={180} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={slug}
            onChange={(event) => { setSlug(event.target.value); setSlugEdited(true); }}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" />
          <span className="mt-1 block text-xs font-normal text-gray-500">Generated from the product name; you can edit it.</span>
        </label>
        <label className="block text-sm font-medium text-gray-700">
          SKU
          <input name="sku" maxLength={120} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" />
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Category
          <select name="category_id" value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setSubcategoryId(""); }}
            className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-gray-900">
            <option value="">No category</option>
            {activeCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Subcategory
          <select name="subcategory_id" value={subcategoryId} onChange={(event) => setSubcategoryId(event.target.value)} disabled={!categoryId || availableSubcategories.length === 0}
            className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-gray-900 disabled:bg-gray-100">
            <option value="">No subcategory</option>
            {availableSubcategories.map((subcategory) => <option key={subcategory.id} value={subcategory.id}>{subcategory.name}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium text-gray-700 md:col-span-2">
          Short description
          <textarea name="short_description" rows={2} maxLength={300} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" />
        </label>
        <label className="block text-sm font-medium text-gray-700 md:col-span-2">
          Full description
          <textarea name="description" rows={5} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" />
        </label>
      </section>

      <section className="grid gap-5 rounded-xl border border-gray-200 bg-white p-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <h2 className="text-base font-semibold text-gray-900">Pricing & inventory</h2>
          <p className="mt-1 text-sm text-gray-500">Initial stock and product settings are saved together with the product.</p>
        </div>
        <label className="block text-sm font-medium text-gray-700">
          Selling price (₹) <span className="text-red-600">*</span>
          <input name="price" type="number" min="0" step="0.01" required defaultValue="0" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" />
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Compare-at price (₹)
          <input name="compare_at_price" type="number" min="0" step="0.01" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" />
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Initial stock <span className="text-red-600">*</span>
          <input name="quantity" type="number" min="0" step="1" required defaultValue="0" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" />
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Low-stock alert threshold
          <input name="low_stock_threshold" type="number" min="0" step="1" required defaultValue="10" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" />
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Minimum order quantity (MOQ)
          <input name="minimum_order_quantity" type="number" min="1" step="1" required defaultValue="1" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-gray-900" />
        </label>
        <div className="flex items-center rounded-lg border border-gray-200 px-3 py-3">
          <input id="product-active" name="is_active" type="checkbox" value="true" defaultChecked className="h-4 w-4 rounded border-gray-300" />
          <label htmlFor="product-active" className="ml-3 text-sm font-medium text-gray-700">Publish as active product</label>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <a href="/admin/products" className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</a>
        <button type="submit" className="rounded-lg bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800">Create product</button>
      </div>
    </form>
  );
}

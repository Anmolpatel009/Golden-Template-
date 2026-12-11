"use client";

import { useState } from "react";
import { createSubcategory, updateSubcategory } from "@/app/admin/categories/actions";

type SubcategoryInput = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
};

type Props = { categoryId: string; subcategory?: SubcategoryInput };

function slugify(value: string): string {
  return value.toLowerCase().trim().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export default function SubcategoryForm({ categoryId, subcategory }: Props) {
  const [name, setName] = useState(subcategory?.name ?? "");
  const [slug, setSlug] = useState(subcategory?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(subcategory));
  const action = subcategory
    ? updateSubcategory.bind(null, categoryId, subcategory.id)
    : createSubcategory.bind(null, categoryId);

  return (
    <form action={action} className="max-w-3xl space-y-6 rounded-xl border border-gray-200 bg-white p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-gray-700">
          Subcategory name <span className="text-red-600">*</span>
          <input name="name" required maxLength={120} value={name} onChange={(event) => {
            const value = event.target.value;
            setName(value);
            if (!slugTouched) setSlug(slugify(value));
          }} placeholder="Embroidered Side Bags" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal text-gray-900 outline-none focus:border-gray-900" />
        </label>
        <label className="block text-sm font-medium text-gray-700">
          URL slug <span className="text-red-600">*</span>
          <input name="slug" required maxLength={140} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={slug} onChange={(event) => {
            setSlug(event.target.value.toLowerCase());
            setSlugTouched(true);
          }} placeholder="embroidered-side-bags" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal text-gray-900 outline-none focus:border-gray-900" />
          <span className="mt-1 block text-xs font-normal text-gray-500">Must be unique within this category.</span>
        </label>
      </div>

      <label className="block text-sm font-medium text-gray-700">
        Description
        <textarea name="description" rows={4} maxLength={5000} defaultValue={subcategory?.description ?? ""} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal text-gray-900 outline-none focus:border-gray-900" />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-gray-700">
          Subcategory display position
          <input name="display_order" type="number" min="0" step="1" defaultValue={subcategory?.display_order ?? 0} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal text-gray-900 outline-none focus:border-gray-900" />
          <span className="mt-1 block text-xs font-normal text-gray-500">Lower numbers appear first. This does not change product ordering.</span>
        </label>
        <label className="flex items-center gap-3 self-start pt-8 text-sm font-medium text-gray-700">
          <input type="checkbox" name="is_active" value="true" defaultChecked={subcategory?.is_active ?? true} className="h-4 w-4 rounded border-gray-300" />
          Active — visible as an available subcategory
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-gray-100 pt-5">
        <a href={`/admin/categories/${categoryId}`} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</a>
        <button type="submit" className="rounded-lg bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800">{subcategory ? "Save subcategory" : "Create subcategory"}</button>
      </div>
    </form>
  );
}

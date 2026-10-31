# Product Catalogue — Detailed Source Inspection

Generated: 2026-10-31 21:12:39

Reference: reference-reuse
Inspection mode: Read only


## app\admin\products\page.tsx

```text
import Link from "next/link";
import {
  getAdminProductCatalogCountRows,
  getAdminProducts,
} from "@/lib/admin/products/queries";
import ProductSearchInput from "@/components/products/ProductSearchInput";
import ProductCatalogFilters from "@/components/products/ProductCatalogFilters";
import {
  getAdminCategories,
  getAdminSubcategories,
} from "@/lib/admin/categories/queries";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    category?: string;
    subcategory?: string;
    limit?: string;
  }>;
}) {
  const params = await searchParams;

  const search =
    typeof params.search === "string" ? params.search.trim() : "";

  const categoryId =
    typeof params.category === "string" ? params.category : "";

  const subcategoryId =
    typeof params.subcategory === "string"
      ? params.subcategory
      : "";

  const requestedLimit =
    typeof params.limit === "string"
      ? Number.parseInt(params.limit, 10)
      : 10;
  const visibleLimit =
    Number.isSafeInteger(requestedLimit) && requestedLimit > 0
      ? requestedLimit
      : 10;

  const [products, categories, subcategories, catalogProductRows] = await Promise.all([
    getAdminProducts({
      search,
      categoryId,
      subcategoryId,
    }),
    getAdminCategories(),
    getAdminSubcategories(),
    getAdminProductCatalogCountRows(),
  ]);

  const visibleProducts = products.slice(0, visibleLimit);
  const hasMoreProducts = visibleProducts.length < products.length;
  const nextVisibleLimit = Math.min(visibleLimit + 10, products.length);
  const viewMoreParams = new URLSearchParams();
  if (search) viewMoreParams.set("search", search);
  if (categoryId) viewMoreParams.set("category", categoryId);
  if (subcategoryId) viewMoreParams.set("subcategory", subcategoryId);
  viewMoreParams.set("limit", String(nextVisibleLimit));

  const categoryProductCounts = new Map<string, number>();
  const subcategoryProductCounts = new Map<string, number>();

  for (const product of catalogProductRows) {
    if (product.category_id) {
      categoryProductCounts.set(
        product.category_id,
        (categoryProductCounts.get(product.category_id) ?? 0) + 1,
      );
    }

    if (product.subcategory_id) {
      subcategoryProductCounts.set(
        product.subcategory_id,
        (subcategoryProductCounts.get(product.subcategory_id) ?? 0) + 1,
      );
    }
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Products</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage products, categories, pricing, status and inventory.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/categories/new"
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            + Add Category
          </Link>

          <Link
            href="/admin/products/new"
            className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            + Add Product
          </Link>
        </div>
      </div>

      <section className="mb-8 grid gap-4 sm:grid-cols-3" aria-label="Catalog summary">
        <div className="rounded-lg border bg-white p-5">
          <p className="text-sm text-gray-500">Total categories</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{categories.length}</p>
          <p className="mt-1 text-xs text-gray-500">Active and inactive categories</p>
        </div>
        <div className="rounded-lg border bg-white p-5">
          <p className="text-sm text-gray-500">Total subcategories</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{subcategories.length}</p>
          <p className="mt-1 text-xs text-gray-500">Across all categories</p>
        </div>
        <div className="rounded-lg border bg-white p-5">
          <p className="text-sm text-gray-500">Total products</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{catalogProductRows.length}</p>
          <p className="mt-1 text-xs text-gray-500">Across the full catalog</p>
        </div>
      </section>

      {/* Categories & Subcategories */}
      <section className="mb-8 rounded-lg border bg-white">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h3 className="font-semibold">Categories & Subcategories</h3>
            <p className="mt-1 text-sm text-gray-500">
              Manage the categories and subcategories used by your products.
            </p>
          </div>

          <Link
            href="/admin/categories"
            className="text-sm font-medium text-gray-700 underline hover:text-black"
          >
            Manage All
          </Link>
        </div>

        <div className="divide-y">
          {categories.map((category) => {
            const categorySubcategories = subcategories.filter(
              (subcategory) =>
                subcategory.category_id === category.id
            );

            return (
              <div key={category.id} className="px-6 py-5">
                {/* Category */}
                <div className="flex items-center justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <div>
                      <div className="font-medium">
                        {category.name}
                      </div>

                      <div className="mt-1 text-xs text-gray-500">
                        /{category.slug}
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        category.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {category.is_active ? "Active" : "Inactive"}
                    </span>
                    <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                      {categoryProductCounts.get(category.id) ?? 0} products
                    </span>
                    <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                      {categorySubcategories.length} subcategories
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <Link
                      href={`/admin/categories/${category.id}/subcategories/new`}
                      className="text-sm font-medium text-gray-700 underline hover:text-black"
                    >
                      + Add Subcategory
                    </Link>

                    <Link
                      href={`/admin/categories/${category.id}`}
                      className="text-sm font-medium underline"
                    >
                      Manage
                    </Link>
                  </div>
                </div>

                {/* Subcategories */}
                <div className="mt-4 ml-4 border-l pl-5">
                  {categorySubcategories.length === 0 ? (
                    <div className="text-sm text-gray-500">
                      No subcategories.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {categorySubcategories.map((subcategory) => (
                        <div
                          key={subcategory.id}
                          className="flex items-center justify-between rounded-md bg-gray-50 px-4 py-3"
                        >
                          <div>
                            <div className="text-sm font-medium">
                              {subcategory.name}
                            </div>

                            <div className="mt-1 text-xs text-gray-500">
                              /{subcategory.slug}
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <span
                              className={`rounded-full px-2 py-1 text-xs ${
                                subcategory.is_active
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {subcategory.is_active
                                ? "Active"
                                : "Inactive"}
                            </span>

                            <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                              {subcategoryProductCounts.get(subcategory.id) ?? 0} products
                            </span>
                            <Link
                           href={`/admin/categories/${category.id}/subcategories/${subcategory.id}`}
                              className="text-sm font-medium underline"
                            >
                              Edit
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {categories.length === 0 && (
            <div className="px-6 py-10 text-center">
              <p className="text-sm text-gray-500">
                No categories found.
              </p>

              <Link
                href="/admin/categories/new"
                className="mt-3 inline-block text-sm font-medium underline"
              >
                + Add your first category
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Products */}
      {/* Product Search & Filters */}
      <form
        action="/admin/products#product-list"
        method="get"
        className="mb-4 rounded-lg border bg-white p-4"
      >
        <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_auto]">
          <div>
            <label
              htmlFor="admin-product-search"
              className="mb-1 block text-sm font-medium"
            >
              Search product
            </label>

            <ProductSearchInput defaultValue={search} />
          </div>

          <ProductCatalogFilters
            categories={categories}
            subcategories={subcategories}
            selectedCategoryId={categoryId}
            selectedSubcategoryId={subcategoryId}
          />



          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              Filter
            </button>

            {(search || categoryId || subcategoryId) && (
              <Link
                href="/admin/products"
                className="rounded-md border px-4 py-2 text-sm font-medium text-gray-700"
              >
                Clear
              </Link>
            )}
          </div>
        </div>

        <p className="mt-3 text-xs text-gray-500">
          Found {products.length} matching product
          {products.length === 1 ? "" : "s"}.
        </p>
      </form>


      <section id="product-list">
        <div className="mb-4">
          <h3 className="font-semibold">Products</h3>
          <p className="mt-1 text-sm text-gray-500">
            Manage product pricing, inventory and status.
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="px-5 py-3 font-medium">
                    Product
                  </th>

                  <th className="px-5 py-3 font-medium">
                    SKU
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Price
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Stock
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Status
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {visibleProducts.map((product) => {
                  const inventory = Array.isArray(product.inventory)
                    ? product.inventory[0]
                    : product.inventory;

                  const quantity = inventory?.quantity ?? 0;
                  const reserved =
                    inventory?.reserved_quantity ?? 0;

                  const available = Math.max(
                    quantity - reserved,
                    0
                  );

                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="font-medium">
                          {product.name}
                        </div>

                        <div className="text-xs text-gray-500">
                          {product.slug}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {product.sku || "â€”"}
                      </td>

                      <td className="px-5 py-4">
                        â‚¹
                        {Number(product.price).toLocaleString(
                          "en-IN"
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div>{available}</div>

                        {reserved > 0 && (
                          <div className="text-xs text-gray-500">
                            {reserved} reserved
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2 py-1 text-xs ${
                            product.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {product.is_active
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-4">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="font-medium underline"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/admin/products/new?clone=${product.id}`}
                          className="text-sm font-medium text-gray-700 underline"
                        >
                          Clone
                        </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {products.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-lg border bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-600">
            Showing {visibleProducts.length} of {products.length} matching product{products.length === 1 ? "" : "s"}.
          </p>
          {hasMoreProducts && (
            <Link
              href={`/admin/products?${viewMoreParams.toString()}#product-list`}
              className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              View more
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
```

## components\products\ProductCatalogFilters.tsx

```text
"use client";

import { useState } from "react";

type CategoryOption = {
  id: string;
  name: string;
  is_active: boolean;
};

type SubcategoryOption = {
  id: string;
  category_id: string;
  name: string;
  is_active: boolean;
};

type Props = {
  categories: CategoryOption[];
  subcategories: SubcategoryOption[];
  selectedCategoryId: string;
  selectedSubcategoryId: string;
};

export default function ProductCatalogFilters({
  categories,
  subcategories,
  selectedCategoryId,
  selectedSubcategoryId,
}: Props) {
  const [categoryId, setCategoryId] = useState(selectedCategoryId);
  const [subcategoryId, setSubcategoryId] = useState(selectedSubcategoryId);

  const activeCategories = categories.filter((category) => category.is_active);
  const availableSubcategories = subcategories.filter(
    (subcategory) =>
      subcategory.is_active &&
      Boolean(categoryId) &&
      subcategory.category_id === categoryId
  );

  return (
    <>
      <div>
        <label
          htmlFor="admin-product-category"
          className="mb-1 block text-sm font-medium"
        >
          Category
        </label>
        <select
          id="admin-product-category"
          name="category"
          value={categoryId}
          onChange={(event) => {
            setCategoryId(event.target.value);
            setSubcategoryId("");
          }}
          className="w-full rounded-md border px-3 py-2 text-sm"
        >
          <option value="">All categories</option>
          {activeCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="admin-product-subcategory"
          className="mb-1 block text-sm font-medium"
        >
          Subcategory
        </label>
        <select
          id="admin-product-subcategory"
          name="subcategory"
          value={subcategoryId}
          onChange={(event) => setSubcategoryId(event.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm"
          disabled={!categoryId || availableSubcategories.length === 0}
        >
          <option value="">All subcategories</option>
          {availableSubcategories.map((subcategory) => (
            <option key={subcategory.id} value={subcategory.id}>
              {subcategory.name}
            </option>
          ))}
        </select>
        {categoryId && availableSubcategories.length === 0 && (
          <p className="mt-1 text-xs text-gray-500">
            No active subcategories for this category.
          </p>
        )}
      </div>
    </>
  );
}
```

## components\products\ProductSearchInput.tsx

```text
"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

type ProductSuggestion = {
  id: string;
  name: string;
  sku: string | null;
};

type SuggestionsResponse = {
  products?: ProductSuggestion[];
};

export default function ProductSearchInput({
  defaultValue,
}: {
  defaultValue: string;
}) {
  const [query, setQuery] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<ProductSuggestion[]>([]);
  const [shouldSuggest, setShouldSuggest] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [requestFailed, setRequestFailed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = "admin-product-search-suggestions";

  useEffect(() => {
    const term = query.trim();

    if (!shouldSuggest || term.length < 2) {
      return;
    }

    const controller = new AbortController();

    const timeoutId = window.setTimeout(() => {
      void (async () => {
        setIsLoading(true);
        setRequestFailed(false);

        try {
          const response = await fetch(
            `/api/admin/products/suggestions?q=${encodeURIComponent(term)}`,
            {
              signal: controller.signal,
              cache: "no-store",
            }
          );

          if (!response.ok) {
            throw new Error("Product suggestions request failed.");
          }

          const payload =
            (await response.json()) as SuggestionsResponse;
          const results = Array.isArray(payload.products)
            ? payload.products
            : [];

          setSuggestions(results);
          setIsOpen(true);
          setActiveIndex(-1);
        } catch {
          if (!controller.signal.aborted) {
            setSuggestions([]);
            setIsOpen(true);
            setRequestFailed(true);
          }
        } finally {
          if (!controller.signal.aborted) {
            setIsLoading(false);
          }
        }
      })();
    }, 250);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query, shouldSuggest]);

  function chooseProduct(product: ProductSuggestion) {
    const input = inputRef.current;
    const nextQuery = product.name;

    if (input) {
      input.value = nextQuery;
    }

    setQuery(nextQuery);
    setIsOpen(false);
    setShouldSuggest(false);
    setSuggestions([]);
    setActiveIndex(-1);

    // Submit the existing GET form so its category filters are preserved.
    // The form action includes #product-list to keep the results in view.
    input?.form?.requestSubmit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
      setShouldSuggest(false);
      return;
    }

    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => (index + 1) % suggestions.length);
      return;
    }

    if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) =>
        index <= 0 ? suggestions.length - 1 : index - 1
      );
      return;
    }

    if (
      event.key === "Enter" &&
      isOpen &&
      activeIndex >= 0 &&
      suggestions[activeIndex]
    ) {
      event.preventDefault();
      chooseProduct(suggestions[activeIndex]);
    }
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        id="admin-product-search"
        name="search"
        type="search"
        value={query}
        onChange={(event) => {
          const value = event.target.value;
          setQuery(value);
          setShouldSuggest(true);
          setIsOpen(value.trim().length >= 2);
          setIsLoading(value.trim().length >= 2);
          if (value.trim().length < 2) {
            setSuggestions([]);
          }
          setRequestFailed(false);
          setActiveIndex(-1);
        }}
        onFocus={() => {
          if (query.trim().length >= 2) {
            setShouldSuggest(true);
            setIsOpen(true);
            setIsLoading(true);
          }
        }}
        onBlur={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isOpen && query.trim().length >= 2}
        aria-controls={listId}
        aria-activedescendant={
          activeIndex >= 0 && suggestions[activeIndex]
            ? `admin-product-suggestion-${suggestions[activeIndex].id}`
            : undefined
        }
        placeholder="Search by product name or SKU"
        className="w-full rounded-md border px-3 py-2 text-sm"
      />

      {isOpen && query.trim().length >= 2 && (
        <div
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-md border border-gray-200 bg-white py-1 shadow-lg"
        >
          {isLoading ? (
            <p className="px-3 py-2 text-sm text-gray-500">
              Searching productsâ€¦
            </p>
          ) : requestFailed ? (
            <p className="px-3 py-2 text-sm text-red-600">
              Could not load suggestions. You can still use Filter.
            </p>
          ) : suggestions.length === 0 ? (
            <p className="px-3 py-2 text-sm text-gray-500">
              No matching products found.
            </p>
          ) : (
            suggestions.map((product, index) => (
              <button
                key={product.id}
                id={`admin-product-suggestion-${product.id}`}
                type="button"
                role="option"
                aria-selected={activeIndex === index}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => chooseProduct(product)}
                className={`block w-full px-3 py-2 text-left hover:bg-gray-50 ${
                  activeIndex === index ? "bg-gray-100" : ""
                }`}
              >
                <span className="block text-sm font-medium text-gray-900">
                  {product.name}
                </span>
                {product.sku && (
                  <span className="mt-0.5 block text-xs text-gray-500">
                    SKU: {product.sku}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
```

## components\products\ProductForm.tsx

```text
"use client";

import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import ProductImageUploader from "@/components/products/ProductImageUploader";

type Category = {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
};

type Subcategory = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  is_active: boolean;
  display_order: number;
};

type CloneProductImage = {
  image_url: string;
  alt_text: string | null;
  display_order: number | null;
};

type CloneProduct = {
  id: string;
  category_id: string | null;
  subcategory_id: string | null;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  price: number | string;
  compare_at_price: number | string | null;
  sku: string | null;
  is_active: boolean;
  minimum_order_quantity: number | null;
  inventory:
    | { quantity: number; reserved_quantity: number }
    | { quantity: number; reserved_quantity: number }[]
    | null;
  product_images: CloneProductImage[] | null;
};

type Props = {
  categories: Category[];
  subcategories: Subcategory[];
  cloneProduct?: CloneProduct | null;
};

export default function ProductForm({
  categories,
  subcategories,
  cloneProduct = null,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  const cloneInventory = Array.isArray(cloneProduct?.inventory)
    ? cloneProduct.inventory[0]
    : cloneProduct?.inventory;

  const [categoryId, setCategoryId] = useState(
    cloneProduct?.category_id ?? "",
  );
  const [subcategoryId, setSubcategoryId] = useState(
    cloneProduct?.subcategory_id ?? "",
  );
  const [name, setName] = useState(
    cloneProduct ? `${cloneProduct.name} (Copy)` : "",
  );
  const [slug, setSlug] = useState(
    cloneProduct ? `${cloneProduct.slug}-copy` : "",
  );
  const [shortDescription, setShortDescription] = useState(
    cloneProduct?.short_description ?? "",
  );
  const [description, setDescription] = useState(
    cloneProduct?.description ?? "",
  );
  const [price, setPrice] = useState(
    cloneProduct ? String(cloneProduct.price) : "",
  );
  const [compareAtPrice, setCompareAtPrice] = useState(
    cloneProduct?.compare_at_price != null
      ? String(cloneProduct.compare_at_price)
      : "",
  );
  const [sku, setSku] = useState(
    cloneProduct?.sku ? `${cloneProduct.sku}-COPY` : "",
  );
  const [quantity, setQuantity] = useState(
    cloneInventory ? String(cloneInventory.quantity) : "0",
  );
  const [minimumOrderQuantity, setMinimumOrderQuantity] = useState(
    cloneProduct?.minimum_order_quantity != null
      ? String(cloneProduct.minimum_order_quantity)
      : "1",
  );
  const [isActive, setIsActive] = useState(
    cloneProduct?.is_active ?? true,
  );

  const [images, setImages] = useState<File[]>([]);
  const [cloneImagesLoading, setCloneImagesLoading] = useState(
    Boolean(cloneProduct?.product_images?.length),
  );

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const filteredSubcategories = useMemo(
    () =>
      subcategories.filter(
        (subcategory) =>
          subcategory.category_id === categoryId &&
          subcategory.is_active
      ),
    [subcategories, categoryId]
  );

  useEffect(() => {
    const sourceImages = cloneProduct?.product_images ?? [];

    if (!sourceImages?.length) {
      return;
    }

    let cancelled = false;

    async function loadCloneImages() {
      setCloneImagesLoading(true);
      setError("");

      try {
        const orderedImages = [...sourceImages]
          .sort(
            (a, b) =>
              (a.display_order ?? Number.MAX_SAFE_INTEGER) -
              (b.display_order ?? Number.MAX_SAFE_INTEGER),
          )
          .slice(0, 4);

        const files = await Promise.all(
          orderedImages.map(async (image, index) => {
            const response = await fetch(image.image_url);

            if (!response.ok) {
              throw new Error(
                `Failed to load clone image ${index + 1}.`,
              );
            }

            const blob = await response.blob();
            const allowedTypes = [
              "image/jpeg",
              "image/png",
              "image/webp",
              "image/gif",
            ];

            if (!allowedTypes.includes(blob.type)) {
              throw new Error(
                `Clone image ${index + 1} has an unsupported format.`,
              );
            }

            if (blob.size > 25 * 1024 * 1024) {
              throw new Error(
                `Clone image ${index + 1} exceeds the 25MB source-image limit.`,
              );
            }

            const extension =
              blob.type === "image/png"
                ? "png"
                : blob.type === "image/webp"
                  ? "webp"
                  : blob.type === "image/gif"
                    ? "gif"
                    : "jpg";

            return new File(
              [blob],
              `clone-image-${index + 1}.${extension}`,
              { type: blob.type },
            );
          }),
        );

        if (!cancelled) {
          setImages(files);
        }
      } catch (cloneImageError) {
        if (!cancelled) {
          setImages([]);
          setError(
            cloneImageError instanceof Error
              ? cloneImageError.message
              : "Failed to load the source product images.",
          );
        }
      } finally {
        if (!cancelled) {
          setCloneImagesLoading(false);
        }
      }
    }

    loadCloneImages();

    return () => {
      cancelled = true;
    };
  }, [cloneProduct]);

  function makeSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function handleNameChange(value: string) {
    setName(value);

    if (!slug) {
      setSlug(makeSlug(value));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (cloneProduct?.product_images?.length && cloneImagesLoading) {
      setError("Clone images are still loading.");
      return;
    }

    if (
      cloneProduct?.product_images?.length &&
      images.length === 0
    ) {
      setError("The source product images could not be loaded.");
      return;
    }

    setError("");
    setSaving(true);

    const minimumOrderQuantityValue = Number(minimumOrderQuantity);

    if (
      !Number.isInteger(minimumOrderQuantityValue) ||
      minimumOrderQuantityValue < 1
    ) {
      setError("MOQ must be a whole number of at least 1.");
      setSaving(false);
      return;
    }

    /*
     * STEP 1
     * Create the product and inventory.
     *
     * The RPC returns the newly created product UUID.
     */
    const { data: productId, error: productError } =
      await supabase.rpc("create_product_with_inventory_with_short_description", {
        p_category_id: categoryId || null,
        p_subcategory_id: subcategoryId || null,
        p_name: name.trim(),
        p_slug: slug.trim(),
        p_description: description.trim() || null,
        p_short_description: shortDescription.trim() || null,
        p_price: Number(price),
        p_compare_at_price: compareAtPrice
          ? Number(compareAtPrice)
          : null,
        p_sku: sku.trim(),
        p_is_active: isActive,
        p_quantity: Number(quantity),
      });

    if (productError) {
      setError(productError.message);
      setSaving(false);
      return;
    }

    if (!productId) {
      setError("Product could not be created.");
      setSaving(false);
      return;
    }

    const { error: minimumOrderQuantityError } = await supabase
      .from("products")
      .update({
        minimum_order_quantity: minimumOrderQuantityValue,
      })
      .eq("id", productId);

    if (minimumOrderQuantityError) {
      setError(
        `Product was created, but MOQ could not be saved: ${minimumOrderQuantityError.message}`
      );
      setSaving(false);
      return;
    }

    /*
     * STEP 2
     * Upload product images.
     */
    const uploadedFiles: string[] = [];

    try {
      for (let index = 0; index < images.length; index++) {
        const file = await prepareImageForUpload(images[index], "product");

        const extension =
          file.name.split(".").pop()?.toLowerCase() || "jpg";

        const fileName = `${crypto.randomUUID()}.${extension}`;

        const filePath = `products/${productId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) {
          throw new Error(
            `Failed to upload ${file.name}: ${uploadError.message}`
          );
        }

        uploadedFiles.push(filePath);

        /*
         * STEP 3
         * Generate the public URL for the uploaded image.
         */
        const {
          data: { publicUrl },
        } = supabase.storage
          .from("product-images")
          .getPublicUrl(filePath);

        /*
         * STEP 4
         * Save image metadata in product_images.
         */
        const { error: imageRecordError } = await supabase
          .from("product_images")
          .insert({
            product_id: productId,
            image_url: publicUrl,
            alt_text: name.trim(),
            display_order: index,
          });

        if (imageRecordError) {
          throw new Error(
            `Failed to save image information: ${imageRecordError.message}`
          );
        }
      }
    } catch (imageError) {
      /*
       * STEP 5
       * If an image operation fails, remove files that were
       * already uploaded during this submission.
       */
      if (uploadedFiles.length > 0) {
        await supabase.storage
          .from("product-images")
          .remove(uploadedFiles);
      }

      /*
       * Remove image database records that may have been
       * created before the failure.
       */
      await supabase
        .from("product_images")
        .delete()
        .eq("product_id", productId);

      setError(
        imageError instanceof Error
          ? imageError.message
          : "Failed to upload product images."
      );

      setSaving(false);
      return;
    }

    /*
     * STEP 6
     * Everything succeeded.
     */
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      {/* Product Information */}
      <section className="rounded-lg border bg-white p-6">
        <h3 className="mb-5 font-semibold">Product Information</h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">
              Product name
            </label>

            <input
              required
              value={name}
              onChange={(event) => handleNameChange(event.target.value)}
              className="w-full rounded-md border px-3 py-2"
              placeholder="Classic Jute Side Bag"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Slug
            </label>

            <input
              required
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              className="w-full rounded-md border px-3 py-2"
              placeholder="classic-jute-side-bag"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              SKU
            </label>

            <input
              value={sku}
              onChange={(event) => setSku(event.target.value)}
              className="w-full rounded-md border px-3 py-2"
              placeholder="PM-JUTE-001"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">
              Short description
            </label>

            <textarea
              rows={3}
              value={shortDescription}
              onChange={(event) => setShortDescription(event.target.value)}
              className="w-full rounded-md border px-3 py-2"
              placeholder="A concise customer-facing summary shown near the product title."
            />

            <p className="mt-1 text-xs text-gray-500">
              Recommended: 120â€“180 characters.
            </p>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">
              Description
            </label>

            <textarea
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-full rounded-md border px-3 py-2"
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="rounded-lg border bg-white p-6">
        <h3 className="mb-5 font-semibold">Pricing</h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Price (â‚¹)
            </label>

            <input
              required
              min="0"
              step="0.01"
              type="number"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className="w-full rounded-md border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Compare-at price (â‚¹)
            </label>

            <input
              min="0"
              step="0.01"
              type="number"
              value={compareAtPrice}
              onChange={(event) =>
                setCompareAtPrice(event.target.value)
              }
              className="w-full rounded-md border px-3 py-2"
            />
          </div>
        </div>
      </section>

      {/* Category */}
      <section className="rounded-lg border bg-white p-6">
        <h3 className="mb-5 font-semibold">Category</h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Category
            </label>

            <select
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setSubcategoryId("");
              }}
              className="w-full rounded-md border px-3 py-2"
            >
              <option value="">Select category</option>

              {categories
                .filter((category) => category.is_active)
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Subcategory
            </label>

            <select
              value={subcategoryId}
              onChange={(event) =>
                setSubcategoryId(event.target.value)
              }
              disabled={!categoryId}
              className="w-full rounded-md border px-3 py-2 disabled:bg-gray-100"
            >
              <option value="">Select subcategory</option>

              {filteredSubcategories.map((subcategory) => (
                <option
                  key={subcategory.id}
                  value={subcategory.id}
                >
                  {subcategory.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Product Images */}
      {cloneProduct && cloneImagesLoading && (
        <p className="mb-3 text-sm text-gray-500">
          Loading images from the source product...
        </p>
      )}

      <ProductImageUploader
        value={images}
        onChange={setImages}
        disabled={saving}
      />

      {/* Inventory */}
      <section className="rounded-lg border bg-white p-6">
        <h3 className="mb-5 font-semibold">Inventory</h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Initial quantity
            </label>

            <input
              required
              min="0"
              step="1"
              type="number"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className="w-full rounded-md border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Minimum Order Quantity (MOQ)
            </label>

            <input
              required
              min="1"
              step="1"
              type="number"
              value={minimumOrderQuantity}
              onChange={(event) =>
                setMinimumOrderQuantity(event.target.value)
              }
              placeholder="Enter minimum order quantity"
              className="w-full rounded-md border px-3 py-2"
            />

            <p className="mt-1 text-xs text-gray-500">
              Customers cannot order less than this quantity.
            </p>
          </div>
        </div>
      </section>

      {/* Active Status */}
      <section className="rounded-lg border bg-white p-6">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
          />

          <span className="text-sm font-medium">
            Make product active immediately
          </span>
        </label>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="rounded-md border px-5 py-2 text-sm"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-black px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {saving
              ? "Creating..."
              : cloneProduct
                ? "Clone Product"
                : "Create Product"}
        </button>
      </div>
    </form>
  );
}
```

## components\products\ProductEditForm.tsx

```text
"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import ProductImageManager, {
  ProductImage,
} from "@/components/products/ProductImageManager";
import ProductRemovalAction from "@/components/products/ProductRemovalAction";

type Category = {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
};

type Subcategory = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  is_active: boolean;
  display_order: number;
};

type Product = {
  id: string;
  category_id: string | null;
  subcategory_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number | string;
  compare_at_price: number | string | null;
  sku: string | null;
  short_description: string | null;
  is_active: boolean;
  quantity: number;
  reservedQuantity: number;
  minimum_order_quantity: number;
  images: ProductImage[];
};

type Props = {
  product: Product;
  categories: Category[];
  subcategories: Subcategory[];
};

export default function ProductEditForm({
  product,
  categories,
  subcategories,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [categoryId, setCategoryId] = useState(
    product.category_id ?? ""
  );
  const [subcategoryId, setSubcategoryId] = useState(
    product.subcategory_id ?? ""
  );
  const [name, setName] = useState(product.name);
  const [slug, setSlug] = useState(product.slug);
  const [shortDescription, setShortDescription] = useState(
    product.short_description ?? ""
  );
  const [description, setDescription] = useState(
    product.description ?? ""
  );
  const [price, setPrice] = useState(String(product.price));
  const [compareAtPrice, setCompareAtPrice] = useState(
    product.compare_at_price == null
      ? ""
      : String(product.compare_at_price)
  );
  const [sku, setSku] = useState(product.sku ?? "");
  const [quantity, setQuantity] = useState(
    String(product.quantity)
  );
  const [minimumOrderQuantity, setMinimumOrderQuantity] = useState(
    String(product.minimum_order_quantity ?? 1)
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const filteredSubcategories = useMemo(
    () =>
      subcategories.filter(
        (subcategory) =>
          subcategory.category_id === categoryId &&
          subcategory.is_active
      ),
    [subcategories, categoryId]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    const { error: productError } = await supabase
      .from("products")
      .update({
        category_id: categoryId || null,
        subcategory_id: subcategoryId || null,
        name: name.trim(),
        slug: slug.trim(),
        short_description: shortDescription.trim() || null,
        description: description.trim() || null,
        price: Number(price),
        compare_at_price: compareAtPrice
          ? Number(compareAtPrice)
          : null,
        sku: sku.trim() || null,
        minimum_order_quantity: Math.max(
          1,
          Math.floor(Number(minimumOrderQuantity))
        ),
      })
      .eq("id", product.id);

    if (productError) {
      setError(productError.message);
      setSaving(false);
      return;
    }

    const { error: inventoryError } = await supabase
      .from("inventory")
      .update({
        quantity: Number(quantity),
      })
      .eq("product_id", product.id);

    if (inventoryError) {
      setError(inventoryError.message);
      setSaving(false);
      return;
    }

    setSaving(false);
    setSuccess("Product changes saved successfully.");
    router.refresh();
  }

  const available = Math.max(
    Number(quantity) - product.reservedQuantity,
    0
  );

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      <section className="rounded-lg border bg-white p-6">
        <h3 className="mb-5 font-semibold">Product Information</h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">
              Product name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Slug
            </label>
            <input
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-md border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              SKU
            </label>
            <input
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="w-full rounded-md border px-3 py-2"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">
              Short description
            </label>
            <textarea
              rows={3}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full rounded-md border px-3 py-2"
              placeholder="A concise customer-facing summary shown near the product title."
            />
            <p className="mt-1 text-xs text-gray-500">
              Recommended: 120â€“180 characters.
            </p>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">
              Description
            </label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border px-3 py-2"
            />
          </div>
        </div>
      </section>

      <section className="rounded-lg border bg-white p-6">
        <h3 className="mb-5 font-semibold">Pricing</h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Price (â‚¹)
            </label>
            <input
              required
              min="0"
              step="0.01"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full rounded-md border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Compare-at price (â‚¹)
            </label>
            <input
              min="0"
              step="0.01"
              type="number"
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
              className="w-full rounded-md border px-3 py-2"
            />
          </div>
        </div>
      </section>

      <section className="rounded-lg border bg-white p-6">
        <h3 className="mb-5 font-semibold">Category</h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Category
            </label>

            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setSubcategoryId("");
              }}
              className="w-full rounded-md border px-3 py-2"
            >
              <option value="">Select category</option>

              {categories
                .filter((category) => category.is_active)
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Subcategory
            </label>

            <select
              value={subcategoryId}
              onChange={(e) => setSubcategoryId(e.target.value)}
              disabled={!categoryId}
              className="w-full rounded-md border px-3 py-2 disabled:bg-gray-100"
            >
              <option value="">Select subcategory</option>

              {filteredSubcategories.map((subcategory) => (
                <option key={subcategory.id} value={subcategory.id}>
                  {subcategory.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <ProductImageManager
        productId={product.id}
        productName={product.name}
        images={product.images}
        disabled={saving}
      />

      <section className="rounded-lg border bg-white p-6">
        <h3 className="mb-5 font-semibold">Inventory</h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Quantity
            </label>

            <input
              required
              min={product.reservedQuantity}
              step="1"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded-md border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Minimum Order Quantity (MOQ)
            </label>
            <input
              required
              min="1"
              step="1"
              type="number"
              value={minimumOrderQuantity}
              onChange={(e) => setMinimumOrderQuantity(e.target.value)}
              className="w-full rounded-md border px-3 py-2"
              placeholder="e.g. 10"
            />
            <p className="mt-1 text-xs text-gray-500">
              Customers cannot order less than this quantity.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Reserved
            </label>

            <div className="rounded-md border bg-gray-50 px-3 py-2">
              {product.reservedQuantity}
            </div>

            <p className="mt-1 text-xs text-gray-500">
              Reserved stock is controlled by orders.
            </p>
          </div>
        </div>

        <div className="mt-4 text-sm">
          Available stock:{" "}
          <span className="font-semibold">{available}</span>
        </div>
      </section>

      <ProductRemovalAction
        productId={product.id}
        productName={product.name}
        reservedQuantity={product.reservedQuantity}
        images={product.images}
      />

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="rounded-md border px-5 py-2 text-sm"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className={`rounded-md px-5 py-2 text-sm font-medium text-white disabled:opacity-50 ${
            success ? "bg-green-600" : "bg-black"
          }`}
        >
          {success ? "Saved" : saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
```

## components\products\ProductImageManager.tsx

```text
"use client";

import { prepareImageForUpload } from "@/lib/utils/prepare-image-for-upload";

import { ChangeEvent, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type ProductImage = {
  id: string;
  image_url: string;
  alt_text: string | null;
  display_order: number;
  created_at: string;
};

type Props = {
  productId: string;
  productName: string;
  images: ProductImage[];
  disabled?: boolean;
};

const MAX_IMAGES = 4;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

function getExtension(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "jpeg") return "jpg";
  if (["jpg", "png", "webp", "gif"].includes(extension ?? "")) {
    return extension;
  }

  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  if (file.type === "image/gif") return "gif";

  return "jpg";
}

function getStoragePath(imageUrl: string | null) {
  if (!imageUrl) return null;

  const marker =
    "/storage/v1/object/public/product-images/";

  const index = imageUrl.indexOf(marker);

  if (index === -1) return null;

  return decodeURIComponent(
    imageUrl.slice(index + marker.length)
  );
}

function sortImages(images: ProductImage[]) {
  return [...images].sort(
    (a, b) => a.display_order - b.display_order
  );
}

export default function ProductImageManager({
  productId,
  productName,
  images: initialImages,
  disabled = false,
}: Props) {
  const supabase = createClient();

  const [images, setImages] = useState(() =>
    sortImages(initialImages)
  );
  const [busyImageId, setBusyImageId] = useState<string | null>(
    null
  );
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const availableSlots = Math.max(
    MAX_IMAGES - images.length,
    0
  );

  const orderedImages = useMemo(
    () => sortImages(images),
    [images]
  );

  function clearMessages() {
    setError("");
    setSuccess("");
  }

  function validateFile(file: File) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error(
        `${file.name}: only JPG, PNG, WebP, and GIF images are supported.`
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error(
        `${file.name} is larger than 5MB.`
      );
    }
  }

  async function uploadFile(file: File) {
    file = await prepareImageForUpload(file, "product");
    validateFile(file);

    const extension = getExtension(file);
    const filePath =
      `products/${productId}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      throw new Error(
        `Failed to upload ${file.name}: ${uploadError.message}`
      );
    }

    const {
      data: { publicUrl },
    } = supabase.storage
      .from("product-images")
      .getPublicUrl(filePath);

    return {
      filePath,
      publicUrl,
    };
  }

  async function handleAddImages(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const selectedFiles = Array.from(
      event.target.files ?? []
    );

    event.target.value = "";

    if (!selectedFiles.length) return;

    clearMessages();

    if (availableSlots <= 0) {
      setError(
        `A product can have a maximum of ${MAX_IMAGES} images.`
      );
      return;
    }

    const filesToUpload = selectedFiles.slice(0, availableSlots);

    if (selectedFiles.length > availableSlots) {
      setError(
        `Only ${availableSlots} image${
          availableSlots === 1 ? "" : "s"
        } can be added. Maximum is ${MAX_IMAGES}.`
      );
    }

    setUploading(true);

    const uploadedPaths: string[] = [];
    const createdImages: ProductImage[] = [];

    try {
      let nextOrder =
        orderedImages.length > 0
          ? Math.max(
              ...orderedImages.map(
                (image) => image.display_order
              )
            ) + 1
          : 0;

      for (const file of filesToUpload) {
        const { filePath, publicUrl } =
          await uploadFile(file);

        uploadedPaths.push(filePath);

        const { data, error: imageRecordError } =
          await supabase
            .from("product_images")
            .insert({
              product_id: productId,
              image_url: publicUrl,
              alt_text: productName,
              display_order: nextOrder,
            })
            .select(
              "id, image_url, alt_text, display_order, created_at"
            )
            .single();

        if (imageRecordError || !data) {
          throw new Error(
            imageRecordError?.message ||
              "Failed to save image information."
          );
        }

        createdImages.push(data as ProductImage);
        nextOrder += 1;
      }

      setImages((current) =>
        sortImages([...current, ...createdImages])
      );

      if (!error) {
        setSuccess(
          `${createdImages.length} image${
            createdImages.length === 1 ? "" : "s"
          } added successfully.`
        );
      }
    } catch (uploadError) {
      if (uploadedPaths.length > 0) {
        await supabase.storage
          .from("product-images")
          .remove(uploadedPaths);
      }

      if (createdImages.length > 0) {
        await supabase
          .from("product_images")
          .delete()
          .in(
            "id",
            createdImages.map((image) => image.id)
          );
      }

      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Failed to add product images."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleReplace(
    image: ProductImage,
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    clearMessages();
    setBusyImageId(image.id);

    let newFilePath: string | null = null;

    try {
      const { filePath, publicUrl } =
        await uploadFile(file);

      newFilePath = filePath;

      const { data, error: updateError } =
        await supabase
          .from("product_images")
          .update({
            image_url: publicUrl,
            alt_text: productName,
          })
          .eq("id", image.id)
          .select(
            "id, image_url, alt_text, display_order, created_at"
          )
          .single();

      if (updateError || !data) {
        throw new Error(
          updateError?.message ||
            "Failed to update image information."
        );
      }

      const oldStoragePath = getStoragePath(
        image.image_url
      );

      if (oldStoragePath && oldStoragePath !== newFilePath) {
        const { error: storageError } =
          await supabase.storage
            .from("product-images")
            .remove([oldStoragePath]);

        if (storageError) {
          setImages((current) =>
            current.map((item) =>
              item.id === image.id
                ? (data as ProductImage)
                : item
            )
          );

          setError(
            `Image replaced, but the old file could not be removed: ${storageError.message}`
          );
          return;
        }
      }

      setImages((current) =>
        current.map((item) =>
          item.id === image.id
            ? (data as ProductImage)
            : item
        )
      );

      setSuccess("Product image replaced successfully.");
    } catch (replaceError) {
      if (newFilePath) {
        await supabase.storage
          .from("product-images")
          .remove([newFilePath]);
      }

      setError(
        replaceError instanceof Error
          ? replaceError.message
          : "Failed to replace product image."
      );
    } finally {
      setBusyImageId(null);
    }
  }

  async function handleDelete(image: ProductImage) {
    const confirmed = window.confirm(
      `Delete this image from ${productName}? This cannot be undone.`
    );

    if (!confirmed) return;

    clearMessages();
    setBusyImageId(image.id);

    try {
      const { error: deleteError } = await supabase
        .from("product_images")
        .delete()
        .eq("id", image.id);

      if (deleteError) {
        throw new Error(deleteError.message);
      }

      const storagePath = getStoragePath(image.image_url);

      if (storagePath) {
        const { error: storageError } =
          await supabase.storage
            .from("product-images")
            .remove([storagePath]);

        if (storageError) {
          setImages((current) =>
            current.filter((item) => item.id !== image.id)
          );
          setError(
            `Image record deleted, but the Storage file could not be removed: ${storageError.message}`
          );
        } else {
          setSuccess("Product image deleted successfully.");
        }
      } else {
        setSuccess("Product image deleted successfully.");
      }

      const remaining = orderedImages.filter(
        (item) => item.id !== image.id
      );

      const reindexed = remaining.map(
        (item, index) => ({
          ...item,
          display_order: index,
        })
      );

      const orderChanges = reindexed.filter((item, index) => {
        const original = remaining[index];
        return (
          original.display_order !==
          item.display_order
        );
      });

      if (orderChanges.length > 0) {
        for (const item of orderChanges) {
          const { error: orderError } =
            await supabase
              .from("product_images")
              .update({
                display_order: item.display_order,
              })
              .eq("id", item.id);

          if (orderError) {
            setError(
              `Image deleted, but image ordering could not be fully normalized: ${orderError.message}`
            );
            break;
          }
        }
      }

      setImages(reindexed);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete product image."
      );
    } finally {
      setBusyImageId(null);
    }
  }

  return (
    <section className="rounded-lg border bg-white p-6">
      <div className="mb-5">
        <h3 className="font-semibold">
          Product Images
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Manage up to {MAX_IMAGES} images. The first image
          is the primary product image.
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        {orderedImages.map((image, index) => {
          const busy = busyImageId === image.id;

          return (
            <div
              key={image.id}
              className="overflow-hidden rounded-md border bg-gray-50"
            >
              <div className="relative">
                <img
                  src={image.image_url}
                  alt={
                    image.alt_text ||
                    `${productName} image ${index + 1}`
                  }
                  className="aspect-square w-full object-cover"
                />

                {index === 0 && (
                  <span className="absolute left-2 top-2 rounded bg-black px-2 py-1 text-xs font-medium text-white">
                    Primary
                  </span>
                )}

                {busy && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/45 text-sm font-medium text-white">
                    Working...
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 p-3">
                <label className="cursor-pointer rounded-md border px-3 py-2 text-xs font-medium hover:bg-gray-100">
                  Replace
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={
                      disabled ||
                      uploading ||
                      busyImageId !== null
                    }
                    onChange={(event) =>
                      handleReplace(image, event)
                    }
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  disabled={
                    disabled ||
                    uploading ||
                    busy
                  }
                  onClick={() =>
                    handleDelete(image)
                  }
                  className="rounded-md border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}

        {availableSlots > 0 && (
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-gray-300 bg-gray-50 text-center hover:bg-gray-100">
            <span className="text-2xl">+</span>

            <span className="mt-2 text-sm font-medium">
              Add Images
            </span>

            <span className="mt-1 px-3 text-xs text-gray-500">
              {availableSlots}{" "}
              {availableSlots === 1
                ? "slot"
                : "slots"}{" "}
              available
            </span>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              disabled={
                disabled ||
                uploading ||
                busyImageId !== null
              }
              onChange={handleAddImages}
              className="hidden"
            />
          </label>
        )}
      </div>

      {!orderedImages.length && (
        <p className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          This product currently has no images.
        </p>
      )}

      <p className="mt-4 text-xs text-gray-500">
        The first image is the primary image shown on product
        listings and product detail pages.
      </p>
    </section>
  );
}
```

## components\products\ProductImageUploader.tsx

```text
"use client";

import { ChangeEvent, useEffect, useState } from "react";

type Props = {
  value: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
};

const MAX_IMAGES = 4;
const MAX_FILE_SIZE = 25 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export default function ProductImageUploader({
  value,
  onChange,
  disabled = false,
}: Props) {
  const [previews, setPreviews] = useState<string[]>([]);

  useEffect(() => {
    const urls = value.map((file) => URL.createObjectURL(file));

    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [value]);

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);

    if (!selectedFiles.length) {
      return;
    }

    const validFiles: File[] = [];

    for (const file of selectedFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        alert(
          `${file.name} is not supported. Use JPG, PNG, WebP, or GIF.`
        );
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        alert(`${file.name} is larger than 25MB.`);
        continue;
      }

      validFiles.push(file);
    }

    const remainingSlots = MAX_IMAGES - value.length;

    if (remainingSlots <= 0) {
      alert(`You can upload a maximum of ${MAX_IMAGES} images.`);
      return;
    }

    const filesToAdd = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      alert(`You can upload a maximum of ${MAX_IMAGES} images.`);
    }

    if (filesToAdd.length > 0) {
      onChange([...value, ...filesToAdd]);
    }

    event.target.value = "";
  }

  function removeImage(index: number) {
    onChange(value.filter((_, fileIndex) => fileIndex !== index));
  }

  return (
    <section className="rounded-lg border bg-white p-6">
      <div className="mb-5">
        <h3 className="font-semibold">Product Images</h3>

        <p className="mt-1 text-sm text-gray-500">
          Upload up to 4 images. JPG, PNG, WebP, or GIF. Maximum 25MB per source image; optimized uploads must be 5MB or less.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        {previews.map((preview, index) => (
          <div
            key={`${preview}-${index}`}
            className="relative overflow-hidden rounded-md border bg-gray-50"
          >
            <img
              src={preview}
              alt={`Product image ${index + 1}`}
              className="aspect-square w-full object-cover"
            />

            {index === 0 && (
              <span className="absolute left-2 top-2 rounded bg-black px-2 py-1 text-xs font-medium text-white">
                Primary
              </span>
            )}

            {value[index]?.type === "image/gif" && (
              <span className="absolute bottom-2 left-2 rounded bg-white px-2 py-1 text-xs font-medium text-gray-700 shadow">
                GIF
              </span>
            )}

            <button
              type="button"
              disabled={disabled}
              onClick={() => removeImage(index)}
              className="absolute right-2 top-2 rounded bg-white px-2 py-1 text-xs font-medium text-red-600 shadow disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        ))}

        {value.length < MAX_IMAGES && (
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-gray-300 bg-gray-50 text-center hover:bg-gray-100">
            <span className="text-2xl">+</span>

            <span className="mt-2 text-sm font-medium">
              Add Images
            </span>

            <span className="mt-1 px-3 text-xs text-gray-500">
              JPG Â· PNG Â· WebP Â· GIF
            </span>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              disabled={disabled}
              onChange={handleFiles}
              className="hidden"
            />
          </label>
        )}
      </div>

      <p className="mt-4 text-xs text-gray-500">
        The first image will be used as the primary product image.
      </p>
    </section>
  );
}
```

## components\products\ProductRemovalAction.tsx

```text
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ProductImage = {
  id: string;
  image_url: string;
};

type Props = {
  productId: string;
  productName: string;
  reservedQuantity: number;
  images: ProductImage[];
};

function getStoragePath(imageUrl: string | null) {
  if (!imageUrl) return null;

  const marker =
    "/storage/v1/object/public/product-images/";

  const index = imageUrl.indexOf(marker);

  if (index === -1) return null;

  return decodeURIComponent(
    imageUrl.slice(index + marker.length)
  );
}

export default function ProductRemovalAction({
  productId,
  productName,
  reservedQuantity,
  images,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleRemove() {
    const confirmed = window.confirm(
      `Remove "${productName}"?\n\n` +
        `â€¢ If this product has order history, it will be kept and its available stock will be set to 0.\n` +
        `â€¢ If it has no order history, it will be permanently deleted.\n\n` +
        `This action cannot be undone.`
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");

    try {
      const {
        data: orderItems,
        error: orderError,
      } = await supabase
        .from("order_items")
        .select("id")
        .eq("product_id", productId)
        .limit(1);

      if (orderError) {
        throw new Error(
          `Could not check order history: ${orderError.message}`
        );
      }

      const hasOrderHistory =
        (orderItems ?? []).length > 0;

      if (hasOrderHistory) {
        const {
          data: inventory,
          error: inventoryFetchError,
        } = await supabase
          .from("inventory")
          .select("reserved_quantity")
          .eq("product_id", productId)
          .maybeSingle();

        if (inventoryFetchError) {
          throw new Error(
            `Could not load inventory: ${inventoryFetchError.message}`
          );
        }

        if (!inventory) {
          throw new Error(
            "Inventory record was not found for this product."
          );
        }

        const reserved = Math.max(
          Number(
            inventory.reserved_quantity ??
              reservedQuantity ??
              0
          ),
          0
        );

        const {
          error: inventoryUpdateError,
        } = await supabase
          .from("inventory")
          .update({
            quantity: reserved,
          })
          .eq("product_id", productId);

        if (inventoryUpdateError) {
          throw new Error(
            `Could not set product stock to zero available: ${inventoryUpdateError.message}`
          );
        }

        window.alert(
          reserved > 0
            ? `Product kept because it has order history. Available stock is now 0 and ${reserved} reserved item(s) were preserved.`
            : "Product kept because it has order history. Available stock is now 0."
        );

        router.refresh();
        return;
      }

      const storagePaths = images
        .map((image) => getStoragePath(image.image_url))
        .filter(
          (path): path is string => Boolean(path)
        );

      const {
        error: productDeleteError,
      } = await supabase
        .from("products")
        .delete()
        .eq("id", productId);

      if (productDeleteError) {
        throw new Error(
          `Could not delete product: ${productDeleteError.message}`
        );
      }

      if (storagePaths.length > 0) {
        const {
          error: storageError,
        } = await supabase.storage
          .from("product-images")
          .remove(storagePaths);

        if (storageError) {
          window.alert(
            `Product deleted successfully, but some image files could not be removed from Storage:\n\n${storageError.message}`
          );
        }
      }

      router.push("/admin/products");
      router.refresh();
    } catch (removeError) {
      setError(
        removeError instanceof Error
          ? removeError.message
          : "Failed to remove product."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-lg border border-red-200 bg-white p-6">
      <div className="mb-5">
        <h3 className="font-semibold text-red-700">
          Remove Product
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Products with order history are preserved and their
          available stock is set to 0. Products without order
          history are permanently deleted.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleRemove}
        disabled={busy}
        className="rounded-md border border-red-300 px-5 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? "Removing..." : "Remove Product"}
      </button>
    </section>
  );
}
```

## components\product-ordering\ProductOrderingManager.tsx

```text
"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ProductImage = {
  image_url: string;
  alt_text: string | null;
  display_order: number;
};

type Product = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  category_id: string | null;
  subcategory_id: string | null;
  is_active: boolean;
  display_order: number | null;
  product_images: ProductImage[] | null;
};

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Subcategory = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
};

type CollectionCard = {
  slot: number;
  collection_type: "category" | "subcategory";
  category_id: string | null;
  subcategory_id: string | null;
  heading: string;
  subheading: string;
  font_family: string;
  font_size: string;
  subheading_font_size?: string;
  font_style: "normal" | "italic";
  font_weight: "400" | "500" | "600" | "700";
  text_color: string;
  background_color: string;
};

type MerchandisingConfig = {
  collectionCards: CollectionCard[];
  newArrivals: string[];
};

type Props = {
  products: Product[];
  categories: Category[];
  subcategories: Subcategory[];
  config: MerchandisingConfig;
};

const MERCHANDISING_KEY = "homepage_merchandising";

function defaultCard(slot: number): CollectionCard {
  return {
    slot,
    collection_type: "category",
    category_id: null,
    subcategory_id: null,
    heading: "",
    subheading: "",
    font_family: "Georgia, serif",
    font_size: "28",
    subheading_font_size: "18",
    font_style: "normal",
    font_weight: "600",
    text_color: "#111111",
    background_color: "#F3F0E7",
  };
}

export default function ProductOrderingManager({
  products,
  categories,
  subcategories,
  config,
}: Props) {
  const supabase = createClient();

  const [ordered, setOrdered] = useState<Product[]>(() =>
    [...products].sort(
      (a: Product, b: Product) =>
        (a.display_order ?? Number.MAX_SAFE_INTEGER) -
        (b.display_order ?? Number.MAX_SAFE_INTEGER)
    )
  );

  const [search, setSearch] = useState<string>("");
  const [visibleCount, setVisibleCount] = useState<number>(10);
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [subcategoryFilter, setSubcategoryFilter] = useState<string>("");
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [savingOrder, setSavingOrder] = useState<boolean>(false);

  const [cards, setCards] = useState<CollectionCard[]>(() => {
    const saved = Array.isArray(config.collectionCards)
      ? config.collectionCards
      : [];

    return [1, 2, 3, 4, 5, 6].map((slot: number) => {
      const found = saved.find(
        (card: CollectionCard) => card.slot === slot
      );
      return found ? { ...defaultCard(slot), ...found } : defaultCard(slot);
    });
  });

  const [newArrivals, setNewArrivals] = useState<string[]>(
    Array.isArray(config.newArrivals) ? [...config.newArrivals] : []
  );

  const [newSearch, setNewSearch] = useState<string>("");
  const [newCategory, setNewCategory] = useState<string>("");
  const [newSubcategory, setNewSubcategory] = useState<string>("");
  const [savingHomepage, setSavingHomepage] = useState<boolean>(false);

  const categoryMap = useMemo(
    () =>
      new Map<string, string>(
        categories.map(
          (category: Category): [string, string] => [
            category.id,
            category.name,
          ]
        )
      ),
    [categories]
  );

  const subcategoryMap = useMemo(
    () =>
      new Map<string, string>(
        subcategories.map(
          (subcategory: Subcategory): [string, string] => [
            subcategory.id,
            subcategory.name,
          ]
        )
      ),
    [subcategories]
  );

  const filteredProducts = useMemo<Product[]>(() => {
    const query = search.trim().toLowerCase();

    return ordered.filter((product: Product) => {
      const matchesSearch =
        query.length === 0 ||
        product.name.toLowerCase().includes(query) ||
        (product.sku ?? "").toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter.length === 0 ||
        product.category_id === categoryFilter;

      const matchesSubcategory =
        subcategoryFilter.length === 0 ||
        product.subcategory_id === subcategoryFilter;

      return matchesSearch && matchesCategory && matchesSubcategory;
    });
  }, [ordered, search, categoryFilter, subcategoryFilter]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMoreProducts = visibleProducts.length < filteredProducts.length;

  function handleDrop(targetId: string): void {
    if (!draggedId || draggedId === targetId) return;

    setOrdered((current: Product[]) => {
      const fromIndex = current.findIndex(
        (product: Product) => product.id === draggedId
      );
      const toIndex = current.findIndex(
        (product: Product) => product.id === targetId
      );

      if (fromIndex < 0 || toIndex < 0) return current;

      const next = [...current];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);

      return next;
    });

    setDraggedId(null);
  }

  async function saveGlobalOrder(): Promise<void> {
    setSavingOrder(true);

    try {
      const results = await Promise.all(
        ordered.map(
          (product: Product, index: number) =>
            supabase
              .from("products")
              .update({ display_order: index + 1 })
              .eq("id", product.id)
        )
      );

      const failed = results.find(
        (result: { error: Error | null }) => result.error
      );

      if (failed?.error) {
        throw failed.error;
      }

      setOrdered((current: Product[]) =>
        current.map((product: Product, index: number) => ({
          ...product,
          display_order: index + 1,
        }))
      );

      alert("Product order saved.");
    } catch (error) {
      alert(
        `Failed to save product order: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setSavingOrder(false);
    }
  }

  function updateCard(
    slot: number,
    patch: Partial<CollectionCard>
  ): void {
    setCards((current: CollectionCard[]) =>
      current.map(
        (card: CollectionCard): CollectionCard =>
          card.slot === slot ? { ...card, ...patch } : card
      )
    );
  }

  const availableNewArrivals = useMemo<Product[]>(() => {
    const query = newSearch.trim().toLowerCase();

    return ordered.filter((product: Product) => {
      const alreadySelected = newArrivals.includes(product.id);

      const matchesSearch =
        query.length === 0 ||
        product.name.toLowerCase().includes(query) ||
        (product.sku ?? "").toLowerCase().includes(query);

      const matchesCategory =
        newCategory.length === 0 ||
        product.category_id === newCategory;

      const matchesSubcategory =
        newSubcategory.length === 0 ||
        product.subcategory_id === newSubcategory;

      return (
        !alreadySelected &&
        matchesSearch &&
        matchesCategory &&
        matchesSubcategory
      );
    });
  }, [ordered, newArrivals, newSearch, newCategory, newSubcategory]);

  function moveNewArrival(index: number, direction: -1 | 1): void {
    const targetIndex = index + direction;

    if (
      targetIndex < 0 ||
      targetIndex >= newArrivals.length
    ) {
      return;
    }

    setNewArrivals((current: string[]) => {
      const next = [...current];
      const currentId = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = currentId;
      return next;
    });
  }

  async function saveHomepage(): Promise<void> {
    setSavingHomepage(true);

    try {
      const payload = JSON.stringify({
        collectionCards: cards,
        newArrivals,
      });

      const { data: existing, error: readError } = await supabase
        .from("homepage_sections")
        .select("id")
        .eq("section_key", MERCHANDISING_KEY)
        .maybeSingle();

      if (readError) throw readError;

      if (existing) {
        const { error } = await supabase
          .from("homepage_sections")
          .update({
            section_type: "merchandising",
            description: payload,
            is_active: true,
          })
          .eq("id", existing.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("homepage_sections")
          .insert({
            section_key: MERCHANDISING_KEY,
            section_type: "merchandising",
            description: payload,
            display_order: 999,
            is_active: true,
          });

        if (error) throw error;
      }

      alert("Homepage configuration saved.");
    } catch (error) {
      alert(
        `Failed to save homepage configuration: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setSavingHomepage(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="mb-5">
          <p className="text-xs uppercase tracking-[0.18em] text-gray-500">
            Products
          </p>
          <h1 className="text-3xl font-semibold">Product Ordering</h1>
          <p className="mt-2 text-sm text-gray-500">
            Drag products into the global order used by the storefront.
          </p>
        </div>

        <div className="mb-5 grid gap-3 md:grid-cols-4">
          <input
            value={search}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
              setSearch(event.target.value);
              setVisibleCount(10);
            }}
            placeholder="Search products or SKU..."
            className="rounded-lg border px-3 py-2 text-sm"
          />

          <select
            value={categoryFilter}
            onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
              setCategoryFilter(event.target.value);
              setSubcategoryFilter("");
              setVisibleCount(10);
            }}
            className="rounded-lg border px-3 py-2 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((category: Category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={subcategoryFilter}
            onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
              setSubcategoryFilter(event.target.value);
              setVisibleCount(10);
            }}
            className="rounded-lg border px-3 py-2 text-sm"
          >
            <option value="">All Subcategories</option>
            {subcategories
              .filter(
                (item: Subcategory) =>
                  categoryFilter.length === 0 ||
                  item.category_id === categoryFilter
              )
              .map((item: Subcategory) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </select>

          <button
            type="button"
            onClick={saveGlobalOrder}
            disabled={savingOrder}
            className="rounded-lg bg-[#4A5D23] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {savingOrder ? "Saving..." : "Save Order"}
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border">
          {visibleProducts.map((product: Product) => {
            const image = [...(product.product_images ?? [])].sort(
              (a: ProductImage, b: ProductImage) =>
                a.display_order - b.display_order
            )[0];

            return (
              <div
                key={product.id}
                draggable
                onDragStart={() => setDraggedId(product.id)}
                onDragOver={(event: React.DragEvent<HTMLDivElement>) =>
                  event.preventDefault()
                }
                onDrop={() => handleDrop(product.id)}
                className="grid grid-cols-[40px_minmax(0,2fr)_1fr_1fr_70px_56px] items-center gap-3 border-b px-4 py-3 last:border-b-0"
              >
                <span className="text-center text-gray-400">â˜·</span>

                <div>
                  <div className="font-medium">
                    {ordered.findIndex(
                      (item: Product) => item.id === product.id
                    ) + 1}
                    . {product.name}
                  </div>
                  <div className="text-xs text-gray-400">
                    {product.sku || "No SKU"}
                  </div>
                </div>

                <span className="text-sm text-gray-600">
                  {categoryMap.get(product.category_id ?? "") || "â€”"}
                </span>

                <span className="text-sm text-gray-600">
                  {subcategoryMap.get(product.subcategory_id ?? "") || "â€”"}
                </span>

                <span className="text-xs font-medium text-green-700">
                  Active
                </span>

                <div className="h-10 w-10 overflow-hidden rounded-md bg-gray-100">
                  {image?.image_url ? (
                    <img
                      src={image.image_url}
                      alt={image.alt_text || product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
              </div>
            );
          })}

          {filteredProducts.length === 0 && (
            <div className="px-4 py-10 text-center text-sm text-gray-500">
              No products match the current filters.
            </div>
          )}
        </div>

        {filteredProducts.length > 0 && (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-600">
              Showing {visibleProducts.length} of {filteredProducts.length} matching products.
            </p>
            {hasMoreProducts && (
              <button
                type="button"
                onClick={() => setVisibleCount((current) => Math.min(current + 10, filteredProducts.length))}
                className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                View more
              </button>
            )}
          </div>
        )}
      </section>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="mb-5">
          <p className="text-xs uppercase tracking-[0.18em] text-gray-500">
            Homepage
          </p>
          <h2 className="text-2xl font-semibold">
            Homepage Collection Cards
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Configure up to six collection cards. Existing cards are preserved.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {[...cards]
            .sort(
              (a: CollectionCard, b: CollectionCard) =>
                a.slot - b.slot
            )
            .map((card: CollectionCard) => (
              <div
                key={card.slot}
                className="rounded-xl border p-4"
              >
                <h3 className="mb-4 font-semibold">
                  Card {card.slot}
                </h3>

                <div className="space-y-3">
                  <select
                    value={card.collection_type}
                    onChange={(
                      event: React.ChangeEvent<HTMLSelectElement>
                    ) =>
                      updateCard(card.slot, {
                        collection_type:
                          event.target.value as CollectionCard["collection_type"],
                        subcategory_id: null,
                      })
                    }
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                  >
                    <option value="category">Category</option>
                    <option value="subcategory">
                      Subcategory
                    </option>
                  </select>

                  <select
                    value={card.category_id ?? ""}
                    onChange={(
                      event: React.ChangeEvent<HTMLSelectElement>
                    ) =>
                      updateCard(card.slot, {
                        category_id:
                          event.target.value || null,
                        subcategory_id: null,
                      })
                    }
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                  >
                    <option value="">Select Category</option>
                    {categories.map((category: Category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>

                  {card.collection_type === "subcategory" && (
                    <select
                      value={card.subcategory_id ?? ""}
                      onChange={(
                        event: React.ChangeEvent<HTMLSelectElement>
                      ) =>
                        updateCard(card.slot, {
                          subcategory_id:
                            event.target.value || null,
                        })
                      }
                      className="w-full rounded-lg border px-3 py-2 text-sm"
                    >
                      <option value="">
                        Select Subcategory
                      </option>
                      {subcategories
                        .filter(
                          (item: Subcategory) =>
                            !card.category_id ||
                            item.category_id === card.category_id
                        )
                        .map((item: Subcategory) => (
                          <option
                            key={item.id}
                            value={item.id}
                          >
                            {item.name}
                          </option>
                        ))}
                    </select>
                  )}

                  <input
                    value={card.heading}
                    onChange={(
                      event: React.ChangeEvent<HTMLInputElement>
                    ) =>
                      updateCard(card.slot, {
                        heading: event.target.value,
                      })
                    }
                    placeholder="Heading"
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                  />

                  <input
                    value={card.subheading}
                    onChange={(
                      event: React.ChangeEvent<HTMLInputElement>
                    ) =>
                      updateCard(card.slot, {
                        subheading: event.target.value,
                      })
                    }
                    placeholder="Subheading"
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-xs text-gray-500">
                      Font Family
                      <select
                        value={card.font_family}
                        onChange={(
                          event: React.ChangeEvent<HTMLSelectElement>
                        ) =>
                          updateCard(card.slot, {
                            font_family: event.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border px-2 py-2 text-sm"
                      >
                        <option value="Georgia, serif">Georgia</option>
                        <option value="Times New Roman, serif">Times New Roman</option>
                        <option value="Palatino Linotype, Book Antiqua, Palatino, serif">Palatino</option>
                        <option value="Garamond, serif">Garamond</option>
                        <option value="Baskerville, serif">Baskerville</option>
                        <option value="Arial, sans-serif">Arial</option>
                        <option value="Helvetica, Arial, sans-serif">Helvetica</option>
                        <option value="Verdana, sans-serif">Verdana</option>
                        <option value="Trebuchet MS, sans-serif">Trebuchet MS</option>
                        <option value="Tahoma, sans-serif">Tahoma</option>
                        <option value="Arial Narrow, Arial, sans-serif">Arial Narrow</option>
                        <option value="Impact, fantasy">Impact</option>
                        <option value="Courier New, monospace">Courier New</option>
                        <option value="Lucida Console, monospace">Lucida Console</option>
                        <option value="system-ui, sans-serif">System UI</option>
                      </select>
                    </label>

                    <label className="text-xs text-gray-500">
                      Heading Size
                      <input
                        type="number"
                        min="16"
                        max="72"
                        value={
                          /^\d+(\.\d+)?$/.test(card.font_size)
                            ? card.font_size
                            : card.font_size === "small"
                              ? "20"
                              : card.font_size === "medium"
                                ? "24"
                                : card.font_size === "xlarge"
                                  ? "36"
                                  : "28"
                        }
                        onChange={(
                          event: React.ChangeEvent<HTMLInputElement>
                        ) =>
                          updateCard(card.slot, {
                            font_size: event.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border px-2 py-2 text-sm"
                      />
                    </label>

                    <label className="text-xs text-gray-500">
                      Subheading Size
                      <input
                        type="number"
                        min="10"
                        max="40"
                        value={card.subheading_font_size || "18"}
                        onChange={(
                          event: React.ChangeEvent<HTMLInputElement>
                        ) =>
                          updateCard(card.slot, {
                            subheading_font_size: event.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border px-2 py-2 text-sm"
                      />
                    </label>

                    <select
                      value={card.font_style}
                      onChange={(
                        event: React.ChangeEvent<HTMLSelectElement>
                      ) =>
                        updateCard(card.slot, {
                          font_style:
                            event.target.value as CollectionCard["font_style"],
                        })
                      }
                      className="rounded-lg border px-2 py-2 text-sm"
                    >
                      <option value="normal">Normal</option>
                      <option value="italic">Italic</option>
                    </select>

                    <select
                      value={card.font_weight}
                      onChange={(
                        event: React.ChangeEvent<HTMLSelectElement>
                      ) =>
                        updateCard(card.slot, {
                          font_weight:
                            event.target.value as CollectionCard["font_weight"],
                        })
                      }
                      className="rounded-lg border px-2 py-2 text-sm"
                    >
                      <option value="400">Regular</option>
                      <option value="500">Medium</option>
                      <option value="600">Semibold</option>
                      <option value="700">Bold</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-gray-500">
                      Text
                      <input
                        type="color"
                        value={card.text_color}
                        onChange={(
                          event: React.ChangeEvent<HTMLInputElement>
                        ) =>
                          updateCard(card.slot, {
                            text_color: event.target.value,
                          })
                        }
                        className="mt-1 h-9 w-full rounded border"
                      />
                    </label>

                    <label className="text-xs text-gray-500">
                      Background
                      <input
                        type="color"
                        value={card.background_color}
                        onChange={(
                          event: React.ChangeEvent<HTMLInputElement>
                        ) =>
                          updateCard(card.slot, {
                            background_color:
                              event.target.value,
                          })
                        }
                        className="mt-1 h-9 w-full rounded border"
                      />
                    </label>
                  </div>

                  <div
                    className="rounded-xl p-4"
                    style={{
                      backgroundColor: card.background_color,
                      color: card.text_color,
                      fontFamily:
                        card.font_family === "serif"
                          ? "Georgia, serif"
                          : card.font_family === "sans"
                            ? "ui-sans-serif, sans-serif"
                            : card.font_family === "mono"
                              ? "ui-monospace, monospace"
                              : card.font_family,
                      fontSize:
                        /^\d+(\.\d+)?$/.test(card.font_size)
                          ? Number(card.font_size)
                          : card.font_size === "small"
                            ? 20
                            : card.font_size === "medium"
                              ? 24
                              : card.font_size === "xlarge"
                                ? 36
                                : 28,
                      fontStyle: card.font_style,
                      fontWeight: Number(card.font_weight),
                    }}
                  >
                    <div>
                      {card.heading || "Heading preview"}
                    </div>
                    <div
                      className="mt-1 opacity-70"
                      style={{
                        fontSize: `${card.subheading_font_size || "18"}px`,
                      }}
                    >
                      {card.subheading ||
                        "Subheading preview"}
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </section>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="mb-5">
          <p className="text-xs uppercase tracking-[0.18em] text-gray-500">
            Homepage
          </p>
          <h2 className="text-2xl font-semibold">
            New Arrivals
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Select products and control their homepage order.
          </p>
        </div>

        <div className="mb-5 grid gap-3 md:grid-cols-3">
          <input
            value={newSearch}
            onChange={(
              event: React.ChangeEvent<HTMLInputElement>
            ) => setNewSearch(event.target.value)}
            placeholder="Search products..."
            className="rounded-lg border px-3 py-2 text-sm"
          />

          <select
            value={newCategory}
            onChange={(
              event: React.ChangeEvent<HTMLSelectElement>
            ) => {
              setNewCategory(event.target.value);
              setNewSubcategory("");
            }}
            className="rounded-lg border px-3 py-2 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((category: Category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={newSubcategory}
            onChange={(
              event: React.ChangeEvent<HTMLSelectElement>
            ) => setNewSubcategory(event.target.value)}
            className="rounded-lg border px-3 py-2 text-sm"
          >
            <option value="">All Subcategories</option>
            {subcategories
              .filter(
                (item: Subcategory) =>
                  !newCategory ||
                  item.category_id === newCategory
              )
              .map((item: Subcategory) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </select>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-2">
            <h3 className="font-semibold">
              Available Products
            </h3>

            {availableNewArrivals.map(
              (product: Product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between rounded-lg border px-3 py-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">
                      {product.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {categoryMap.get(
                        product.category_id ?? ""
                      ) || ""}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setNewArrivals((current: string[]) => [
                        ...current,
                        product.id,
                      ])
                    }
                    className="rounded-md border px-3 py-1.5 text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>
              )
            )}

            {availableNewArrivals.length === 0 && (
              <p className="py-6 text-sm text-gray-500">
                No products match the current filters.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold">
              Selected Order ({newArrivals.length})
            </h3>

            {newArrivals.map(
              (id: string, index: number) => {
                const product = ordered.find(
                  (item: Product) => item.id === id
                );

                if (!product) return null;

                return (
                  <div
                    key={id}
                    className="flex items-center gap-2 rounded-lg border px-3 py-3"
                  >
                    <span className="w-6 text-center text-xs text-gray-400">
                      {index + 1}
                    </span>

                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {product.name}
                    </span>

                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() =>
                        moveNewArrival(index, -1)
                      }
                      className="rounded border px-2 py-1 text-xs"
                    >
                      â†‘
                    </button>

                    <button
                      type="button"
                      disabled={
                        index === newArrivals.length - 1
                      }
                      onClick={() =>
                        moveNewArrival(index, 1)
                      }
                      className="rounded border px-2 py-1 text-xs"
                    >
                      â†“
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setNewArrivals((current: string[]) =>
                          current.filter(
                            (item: string) => item !== id
                          )
                        )
                      }
                      className="rounded border px-2 py-1 text-xs text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                );
              }
            )}

            {newArrivals.length === 0 && (
              <p className="rounded-lg border border-dashed p-6 text-sm text-gray-500">
                No New Arrivals selected.
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            disabled={savingHomepage}
            onClick={saveHomepage}
            className="rounded-lg bg-[#4A5D23] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {savingHomepage
              ? "Saving..."
              : "Save Homepage Configuration"}
          </button>
        </div>
      </section>
    </div>
  );
}
```

## lib\admin\product-ordering\queries.ts

```text
import { createClient } from "@/lib/supabase/server";

export const MERCHANDISING_KEY = "homepage_merchandising";

export type MerchandisingConfig = {
  collectionCards: Array<{
    slot: number;
    collection_type: "category" | "subcategory";
    category_id: string | null;
    subcategory_id: string | null;
    heading: string;
    subheading: string;
    font_family: "serif" | "sans" | "mono";
    font_size: "small" | "medium" | "large" | "xlarge";
    font_style: "normal" | "italic";
    font_weight: "400" | "500" | "600" | "700";
    text_color: string;
    background_color: string;
  }>;
  newArrivals: string[];
};

export const defaultMerchandisingConfig: MerchandisingConfig = {
  collectionCards: [1, 2, 3, 4, 5, 6].map((slot) => ({
    slot,
    collection_type: "category",
    category_id: null,
    subcategory_id: null,
    heading: "",
    subheading: "",
    font_family: "serif",
    font_size: "large",
    font_style: "normal",
    font_weight: "600",
    text_color: "#111111",
    background_color: "#F3F0E7",
  })),
  newArrivals: [],
};

export async function getProductOrderingData() {
  const supabase = await createClient();

  const [productsResult, categoriesResult, subcategoriesResult, configResult] =
    await Promise.all([
      supabase
        .from("products")
        .select(`
          id,
          name,
          slug,
          sku,
          category_id,
          subcategory_id,
          is_active,
          display_order,
          product_images (
            image_url,
            alt_text,
            display_order
          )
        `)
        .eq("is_active", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false }),

      supabase
        .from("categories")
        .select("id, name, slug, is_active")
        .eq("is_active", true)
        .order("name", { ascending: true }),

      supabase
        .from("subcategories")
        .select("id, category_id, name, slug, is_active")
        .eq("is_active", true)
        .order("name", { ascending: true }),

      supabase
        .from("homepage_sections")
        .select("id, description")
        .eq("section_key", MERCHANDISING_KEY)
        .maybeSingle(),
    ]);

  if (productsResult.error) throw new Error(productsResult.error.message);
  if (categoriesResult.error) throw new Error(categoriesResult.error.message);
  if (subcategoriesResult.error) {
    throw new Error(subcategoriesResult.error.message);
  }
  if (configResult.error) throw new Error(configResult.error.message);

  let config = defaultMerchandisingConfig;

  if (configResult.data?.description) {
    try {
      const parsed = JSON.parse(configResult.data.description);
      config = {
        collectionCards: Array.isArray(parsed.collectionCards)
          ? parsed.collectionCards
          : defaultMerchandisingConfig.collectionCards,
        newArrivals: Array.isArray(parsed.newArrivals)
          ? parsed.newArrivals.filter(
              (id: unknown): id is string => typeof id === "string"
            )
          : [],
      };
    } catch {
      // Keep defaults when legacy/invalid config is encountered.
    }
  }

  return {
    products: productsResult.data ?? [],
    categories: categoriesResult.data ?? [],
    subcategories: subcategoriesResult.data ?? [],
    config,
  };
}
```

## lib\admin\products\queries.ts

```text
import { createClient } from "@/lib/supabase/server";

type AdminProductFilters = {
  search?: string;
  categoryId?: string;
  subcategoryId?: string;
};

export async function getAdminProducts(
  filters: AdminProductFilters = {},
) {
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select(`
      id,
      category_id,
      subcategory_id,
      name,
      slug,
      short_description,
      description,
      price,
      compare_at_price,
      sku,
      is_active,
      created_at,
      updated_at,
      inventory (
        quantity,
        reserved_quantity
      )
    `);

  const search = filters.search?.trim();

  if (search) {
    const safeSearch = search
      .replace(/[\\%_]/g, (value) => `\\${value}`)
      .replace(/,/g, "\\,");

    query = query.or(
      `name.ilike.%${safeSearch}%,sku.ilike.%${safeSearch}%`,
    );
  }

  if (filters.categoryId) {
    query = query.eq("category_id", filters.categoryId);
  }

  if (filters.subcategoryId) {
    query = query.eq("subcategory_id", filters.subcategoryId);
  }

  const { data, error } = await query.order("created_at", {
    ascending: false,
  });

  if (error) {
    throw new Error(`Failed to load products: ${error.message}`);
  }

  return data ?? [];
}

export async function getAdminCategories() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, is_active")
    .order("name");

  if (error) {
    throw new Error(`Failed to load categories: ${error.message}`);
  }

  return data ?? [];
}

export async function getAdminSubcategories() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("subcategories")
    .select(
      "id, category_id, name, slug, is_active, display_order"
    )
    .order("display_order")
    .order("name");

  if (error) {
    throw new Error(
      `Failed to load subcategories: ${error.message}`
    );
  }

  return data ?? [];
}

export async function getAdminProduct(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      category_id,
      subcategory_id,
      name,
      slug,
      short_description,
      description,
      price,
      compare_at_price,
      sku,
      is_active,
      minimum_order_quantity,
      inventory (
        quantity,
        reserved_quantity
      ),
      product_images (
        id,
        image_url,
        alt_text,
        display_order,
        created_at
      )
    `)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load product: ${error.message}`);
  }

  return data;
}

export async function getAdminProductSuggestions(searchTerm: string) {
  const supabase = await createClient();
  const search = searchTerm.trim();

  if (search.length < 2 || search.length > 100) {
    return [];
  }

  const safeSearch = search
    .replace(/[\\%_]/g, (value) => `\\${value}`)
    .replace(/,/g, "\\,");

  const { data, error } = await supabase
    .from("products")
    .select("id, name, sku")
    .or(`name.ilike.%${safeSearch}%,sku.ilike.%${safeSearch}%`)
    .order("created_at", { ascending: false })
    .limit(8);

  if (error) {
    throw new Error(`Failed to load product suggestions: ${error.message}`);
  }

  return data ?? [];
}

export async function getAdminProductCatalogCountRows() {
  const supabase = await createClient();
  const pageSize = 1000;
  const rows: {
    id: string;
    category_id: string | null;
    subcategory_id: string | null;
  }[] = [];

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from("products")
      .select("id, category_id, subcategory_id")
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) {
      throw new Error(`Failed to load product catalog counts: ${error.message}`);
    }

    const batch = data ?? [];
    rows.push(...batch);

    if (batch.length < pageSize) break;
  }

  return rows;
}
```

## lib\admin\categories\queries.ts

```text
import { createClient } from "@/lib/supabase/server";

export async function getAdminCategories() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select(`
      id,
      name,
      slug,
      description,
      is_active,
      created_at,
      updated_at
    `)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(
      `Failed to load categories: ${error.message}`
    );
  }

  return data ?? [];
}

export async function getAdminCategory(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select(`
      id,
      name,
      slug,
      description,
      is_active,
      created_at,
      updated_at
    `)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(
      `Failed to load category: ${error.message}`
    );
  }

  return data;
}

export async function getAdminSubcategories() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("subcategories")
    .select(`
      id,
      category_id,
      name,
      slug,
      description,
      display_order,
      is_active,
      created_at,
      updated_at
    `)
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error(
      `Failed to load subcategories: ${error.message}`
    );
  }

  return data ?? [];
}
export async function getAdminSubcategory(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("subcategories")
    .select(`
      id,
      category_id,
      name,
      slug,
      description,
      display_order,
      is_active,
      created_at,
      updated_at
    `)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(
      `Failed to load subcategory: ${error.message}`
    );
  }

  return data;
}
```

## lib\admin\auth.ts

```text
import { createClient } from "@/lib/supabase/server";

export async function getAdminUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: isAdmin, error: adminError } = await supabase.rpc(
    "is_admin"
  );

  if (adminError || !isAdmin) {
    return null;
  }

  return user;
}
```

## lib\supabase\client.ts

```text
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
```

## lib\supabase\server.ts

```text
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Components cannot always modify cookies.
          }
        },
      },
    }
  );
}
```

## Available local SQL migrations

### 202609100002_create_homepage_banners.sql
```sql
create table if not exists public.homepage_banners (
  id uuid primary key default gen_random_uuid(),
  slot integer not null unique
    check (slot between 1 and 4),
  image_url text not null,
  alt_text text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists homepage_banners_active_slot_idx
  on public.homepage_banners (is_active, slot);

alter table public.homepage_banners enable row level security;

drop policy if exists "Public can view active homepage banners"
on public.homepage_banners;

create policy "Public can view active homepage banners"
on public.homepage_banners
for select
to anon, authenticated
using (is_active = true);

drop policy if exists "Admins can view homepage banners"
on public.homepage_banners;

create policy "Admins can view homepage banners"
on public.homepage_banners
for select
to authenticated
using (public.is_admin());

drop policy if exists "Admins can insert homepage banners"
on public.homepage_banners;

create policy "Admins can insert homepage banners"
on public.homepage_banners
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update homepage banners"
on public.homepage_banners;

create policy "Admins can update homepage banners"
on public.homepage_banners
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete homepage banners"
on public.homepage_banners;

create policy "Admins can delete homepage banners"
on public.homepage_banners
for delete
to authenticated
using (public.is_admin());
```
### 202609100003_add_homepage_banner_destination_url.sql
```sql
alter table public.homepage_banners
add column if not exists destination_url text;
```

## Inspection limitations

- No live database connection was made.
- No environment files were read.
- No application files or database objects were modified.
- Source inspection does not replace runtime testing.
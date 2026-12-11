"use client";

import { useMemo, useState } from "react";
import { createClient as createBrowserSupabaseClient } from "@/lib/supabase/client";
import { commitCatalogImport } from "../actions";
import { saveCatalogProductImages } from "../image-actions";
import {
  CATALOG_IMAGE_MIME_TYPES,
  MAX_CATALOG_IMAGE_FILE_BYTES,
  MAX_CATALOG_IMAGE_TOTAL_BYTES,
  ProductImageDropzone,
  ProductImagePreview,
  catalogImageFileKey,
  formatCatalogImageBytes,
} from "./catalog-image-review";

type Field = "name" | "sku" | "description" | "short_description" | "price" | "compare_at_price" | "category" | "subcategory" | "quantity" | "minimum_order_quantity" | "low_stock_threshold" | "status";
type Mapping = Record<Field, number>;
type RawRow = { sourceRow: number; values: string[] };
type Category = { id: string; name: string; slug: string; is_active: boolean };
type Subcategory = { id: string; category_id: string; name: string; slug: string; is_active: boolean };
type Row = {
  sourceRow: number; name: string; sku: string; description: string; shortDescription: string;
  price: string; compareAtPrice: string; category: string; subcategory: string;
  quantity: string; minimumOrderQuantity: string; lowStockThreshold: string; statusRaw: string; isActive: boolean;
  images: File[];
};
type Checked = { issues: string[]; price: number | null; compareAtPrice: number | null; quantity: number | null; moq: number | null; threshold: number | null };
type Result = { source_row: number; status: "created" | "failed" | "invalid"; product_id: string | null; message: string };
type ParsePayload = { fileName: string; headers: string[]; rows: RawRow[]; suggestedMapping: Partial<Mapping>; categories: Category[]; subcategories: Subcategory[]; existingSkus: string[]; error?: string };
type ImageUploadReport = { source_row: number; product_name: string; uploaded_count: number; failed_count: number; message: string };

const FIELDS: Array<{ key: Field; label: string; required?: boolean }> = [
  { key: "name", label: "Product name", required: true }, { key: "sku", label: "SKU" },
  { key: "description", label: "Description" }, { key: "short_description", label: "Short description" },
  { key: "price", label: "Price", required: true }, { key: "compare_at_price", label: "Compare-at price" },
  { key: "category", label: "Category" }, { key: "subcategory", label: "Subcategory" },
  { key: "quantity", label: "Initial stock" }, { key: "minimum_order_quantity", label: "MOQ" },
  { key: "low_stock_threshold", label: "Low-stock threshold" }, { key: "status", label: "Status" },
];
const EMPTY_MAP: Mapping = { name: -1, sku: -1, description: -1, short_description: -1, price: -1, compare_at_price: -1, category: -1, subcategory: -1, quantity: -1, minimum_order_quantity: -1, low_stock_threshold: -1, status: -1 };
const fieldClass = "mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-gray-900";
const cellClass = "w-full min-w-28 rounded-md border border-gray-300 bg-white px-2 py-2 text-sm outline-none focus:border-gray-900";

function normalize(value: string): string { return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase("en-IN"); }
function amount(value: string, optional = false): number | null {
  if (!value.trim()) return optional ? null : Number.NaN;
  const cleaned = value.replace(/₹/g, "").replace(/\b(?:inr|rs\.?|rupees?)\b/gi, "").replace(/[\s,]/g, "");
  if (!/^-?\d+(?:\.\d+)?$/.test(cleaned)) return Number.NaN;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}
function integer(value: string, fallback: number): number {
  if (!value.trim()) return fallback;
  if (!/^\d+$/.test(value.trim())) return Number.NaN;
  const parsed = Number(value.trim());
  return Number.isSafeInteger(parsed) ? parsed : Number.NaN;
}
function parseStatus(value: string): boolean | null {
  const normalized = normalize(value);
  if (!normalized || ["active", "yes", "true", "1", "published", "enabled"].includes(normalized)) return true;
  if (["inactive", "no", "false", "0", "draft", "disabled", "unpublished"].includes(normalized)) return false;
  return null;
}
function mapRows(rawRows: RawRow[], mapping: Mapping): Row[] {
  const get = (row: RawRow, field: Field) => mapping[field] >= 0 ? (row.values[mapping[field]] ?? "").trim() : "";
  return rawRows.map((raw) => {
    const statusRaw = get(raw, "status");
    return {
      sourceRow: raw.sourceRow, name: get(raw, "name"), sku: get(raw, "sku"),
      description: get(raw, "description"), shortDescription: get(raw, "short_description"),
      price: get(raw, "price"), compareAtPrice: get(raw, "compare_at_price"),
      category: get(raw, "category"), subcategory: get(raw, "subcategory"),
      quantity: get(raw, "quantity") || "0", minimumOrderQuantity: get(raw, "minimum_order_quantity") || "1",
      lowStockThreshold: get(raw, "low_stock_threshold") || "10", statusRaw, isActive: parseStatus(statusRaw) ?? true,
      images: [],
    };
  });
}
function csvCell(value: string): string { return `"${value.replace(/"/g, '""')}"`; }

type CommitRow = {
  sourceRow: number; name: string; sku: string; description: string; shortDescription: string;
  price: string; compareAtPrice: string; category: string; subcategory: string;
  quantity: string; minimumOrderQuantity: string; lowStockThreshold: string; isActive: boolean;
};

const IMAGE_EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

async function sha256FileHex(file: File): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export default function CatalogUploadStudio() {
  const [stage, setStage] = useState<"upload" | "mapping" | "review" | "images" | "final-review" | "done">("upload");
  const [fileName, setFileName] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<RawRow[]>([]);
  const [mapping, setMapping] = useState<Mapping>(EMPTY_MAP);
  const [rows, setRows] = useState<Row[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [existingSkus, setExistingSkus] = useState<string[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [imageReports, setImageReports] = useState<ImageUploadReport[]>([]);
  const [uploadedImageKeys, setUploadedImageKeys] = useState<string[]>([]);
  const [imageProgress, setImageProgress] = useState({ completed: 0, total: 0 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function uploadFile(file?: File) {
    if (!file) return;
    setBusy(true); setError("");
    try {
      const form = new FormData(); form.append("file", file);
      const response = await fetch("/api/admin/catalog-upload/parse", { method: "POST", body: form });
      const payload = await response.json() as ParsePayload;
      if (!response.ok) throw new Error(payload.error || "Could not read the catalogue.");
      setFileName(payload.fileName); setHeaders(payload.headers); setRawRows(payload.rows);
      setCategories(payload.categories ?? []); setSubcategories(payload.subcategories ?? []);
      setExistingSkus(payload.existingSkus ?? []); setMapping({ ...EMPTY_MAP, ...payload.suggestedMapping });
      setRows([]); setResults([]); setImageReports([]); setUploadedImageKeys([]); setImageProgress({ completed: 0, total: 0 }); setStage("mapping");
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not read the selected file."); }
    finally { setBusy(false); }
  }

  function changeMapping(field: Field, value: string) {
    setMapping((current) => ({ ...current, [field]: value === "" ? -1 : Number(value) }));
  }
  function generatePreview() {
    if (mapping.name < 0 || mapping.price < 0) { setError("Map both Product name and Price first."); return; }
    setError(""); setRows(mapRows(rawRows, mapping)); setStage("review");
  }
  function editRow(sourceRow: number, patch: Partial<Row>) {
    setRows((current) => current.map((row) => row.sourceRow === sourceRow ? { ...row, ...patch } : row));
  }

  function addImages(sourceRow: number, incomingFiles: File[]) {
    const row = rows.find((item) => item.sourceRow === sourceRow);
    if (!row || incomingFiles.length === 0) return;

    const currentBytes = rows.reduce((total, item) => total + item.images.reduce((sum, file) => sum + file.size, 0), 0);
    const knownFiles = new Set(row.images.map((file) => catalogImageFileKey(sourceRow, file)));
    const nextFiles: File[] = [];
    const issues: string[] = [];
    let nextTotalBytes = currentBytes;

    for (const file of incomingFiles) {
      if (!(CATALOG_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
        issues.push(`${file.name}: use JPG, PNG, WebP or GIF.`);
        continue;
      }
      if (file.size <= 0 || file.size > MAX_CATALOG_IMAGE_FILE_BYTES) {
        issues.push(`${file.name}: each image must be smaller than or equal to 10 MB.`);
        continue;
      }
      if (knownFiles.has(catalogImageFileKey(sourceRow, file))) {
        issues.push(`${file.name}: this image is already assigned to this product.`);
        continue;
      }
      if (row.images.length + nextFiles.length >= 4) {
        issues.push(`${row.name}: a maximum of four images is allowed per product.`);
        continue;
      }
      if (nextTotalBytes + file.size > MAX_CATALOG_IMAGE_TOTAL_BYTES) {
        issues.push("The image selection exceeds the 300 MB total limit for one catalogue import.");
        continue;
      }
      knownFiles.add(catalogImageFileKey(sourceRow, file));
      nextFiles.push(file);
      nextTotalBytes += file.size;
    }

    if (nextFiles.length) editRow(sourceRow, { images: [...row.images, ...nextFiles] });
    setError(issues.length ? issues.slice(0, 4).join(" ") : "");
  }

  function removeImage(sourceRow: number, imageIndex: number) {
    const row = rows.find((item) => item.sourceRow === sourceRow);
    if (!row) return;
    const removed = row.images[imageIndex];
    editRow(sourceRow, { images: row.images.filter((_, index) => index !== imageIndex) });
    if (removed) {
      const removedKey = catalogImageFileKey(sourceRow, removed);
      setUploadedImageKeys((current) => current.filter((key) => key !== removedKey));
    }
  }

  function moveImage(sourceRow: number, imageIndex: number, direction: -1 | 1) {
    const row = rows.find((item) => item.sourceRow === sourceRow);
    if (!row) return;
    const targetIndex = imageIndex + direction;
    if (targetIndex < 0 || targetIndex >= row.images.length) return;
    const images = [...row.images];
    [images[imageIndex], images[targetIndex]] = [images[targetIndex], images[imageIndex]];
    editRow(sourceRow, { images });
  }

  const checks = useMemo(() => {
    const counts = new Map<string, number>();
    rows.forEach((row) => { const sku = normalize(row.sku); if (sku) counts.set(sku, (counts.get(sku) ?? 0) + 1); });
    const oldSkus = new Set(existingSkus.map(normalize));
    return rows.map((row): Checked => {
      const issues: string[] = [];
      const price = amount(row.price);
      const compareAtPrice = amount(row.compareAtPrice, true);
      const quantity = integer(row.quantity, 0);
      const moq = integer(row.minimumOrderQuantity, 1);
      const threshold = integer(row.lowStockThreshold, 10);
      if (!row.name.trim()) issues.push("Product name is required.");
      if (!Number.isFinite(price) || (price ?? -1) < 0) issues.push("Enter a valid non-negative price.");
      if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice < 0)) issues.push("Compare-at price is invalid.");
      if (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > 2147483647) issues.push("Stock must be a non-negative whole number.");
      if (!Number.isSafeInteger(moq) || moq < 1 || moq > 2147483647) issues.push("MOQ must be a positive whole number.");
      if (!Number.isSafeInteger(threshold) || threshold < 0 || threshold > 2147483647) issues.push("Low-stock threshold must be a non-negative whole number.");
      const sku = normalize(row.sku);
      if (sku && oldSkus.has(sku)) issues.push("This SKU already exists. Change it or leave it blank.");
      if (sku && (counts.get(sku) ?? 0) > 1) issues.push("This SKU appears more than once in this file.");
      if (row.category.trim().length > 255) issues.push("Category name must be 255 characters or fewer.");
      if (row.subcategory.trim() && !row.category.trim()) issues.push("Choose a category before assigning a subcategory.");
      if (row.subcategory.trim().length > 255) issues.push("Subcategory name must be 255 characters or fewer.");
      const taxonomySlug = (value: string) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("en-IN").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 160);
      if (row.category.trim() && !taxonomySlug(row.category)) issues.push("Category name needs at least one letter or number.");
      if (row.subcategory.trim() && !taxonomySlug(row.subcategory)) issues.push("Subcategory name needs at least one letter or number.");
      if (parseStatus(row.statusRaw) === null) issues.push("Use Active or Inactive for status.");
      return {
        issues,
        price: Number.isFinite(price) ? price : null,
        compareAtPrice: compareAtPrice === null ? null : Number.isFinite(compareAtPrice) ? compareAtPrice : null,
        quantity: Number.isSafeInteger(quantity) && quantity >= 0 ? quantity : null,
        moq: Number.isSafeInteger(moq) && moq >= 1 ? moq : null,
        threshold: Number.isSafeInteger(threshold) && threshold >= 0 ? threshold : null,
      };
    });
  }, [rows, existingSkus, categories, subcategories]);

  const readyCount = checks.filter((item) => item.issues.length === 0).length;
  const needsFixCount = checks.length - readyCount;
  const createdCount = results.filter((item) => item.status === "created").length;
  const failedCount = results.length - createdCount;
  const readyRows = rows.filter((_, index) => checks[index]?.issues.length === 0);
  const selectedImageCount = rows.reduce((total, row) => total + row.images.length, 0);
  const selectedImageBytes = rows.reduce((total, row) => total + row.images.reduce((sum, file) => sum + file.size, 0), 0);
  const productsWithImages = rows.filter((row, index) => checks[index]?.issues.length === 0 && row.images.length > 0).length;
  const uploadedImageCount = imageReports.reduce((total, report) => total + report.uploaded_count, 0);
  const failedImageCount = imageReports.reduce((total, report) => total + report.failed_count, 0);

  async function uploadImagesForCreatedProducts(importResults: Result[]) {
    const jobs = importResults
      .filter((item) => item.status === "created" && typeof item.product_id === "string")
      .map((item) => ({ result: item, row: rows.find((row) => row.sourceRow === item.source_row) }))
      .filter((item): item is { result: Result & { product_id: string }; row: Row } => Boolean(item.row?.images.length));

    if (jobs.length === 0) {
      setImageProgress({ completed: 0, total: 0 });
      return;
    }

    setImageProgress({ completed: 0, total: jobs.length });
    const uploadedKeys = new Set(uploadedImageKeys);
    let nextJob = 0;
    let completedJobs = 0;

    try {
      const supabase = createBrowserSupabaseClient();
      const workerCount = Math.min(3, jobs.length);
      await Promise.all(Array.from({ length: workerCount }, async () => {
        while (true) {
          const jobIndex = nextJob;
          nextJob += 1;
          if (jobIndex >= jobs.length) return;

          const { result, row } = jobs[jobIndex];
          const pending = row.images
            .map((file, index) => ({ file, index, key: catalogImageFileKey(row.sourceRow, file) }))
            .filter((item) => !uploadedKeys.has(item.key));

          if (pending.length > 0) {
            const stored: Array<{ path: string; displayOrder: number; key: string }> = [];
            const failures: string[] = [];

            await Promise.all(pending.map(async (item) => {
              try {
                const extension = IMAGE_EXTENSION_BY_MIME[item.file.type];
                if (!extension) {
                  failures.push(`${item.file.name}: unsupported image format.`);
                  return;
                }

                const contentHash = await sha256FileHex(item.file);
                const path = `products/${result.product_id}/${item.index + 1}-${contentHash}.${extension}`;
                const { error: uploadError } = await supabase.storage.from("product-images").upload(path, item.file, {
                  cacheControl: "31536000",
                  contentType: item.file.type,
                  upsert: true,
                });

                if (uploadError) {
                  failures.push(`${item.file.name}: ${uploadError.message}`);
                  return;
                }

                stored.push({ path, displayOrder: item.index, key: item.key });
              } catch (caught) {
                failures.push(`${item.file.name}: ${caught instanceof Error ? caught.message : "Upload request failed."}`);
              }
            }));

            if (stored.length > 0) {
              let saveError = "";
              try {
                const saved = await saveCatalogProductImages({
                  productId: result.product_id,
                  images: stored.map((item) => ({ path: item.path, displayOrder: item.displayOrder })),
                });
                saveError = saved.error ?? "";
              } catch (caught) {
                saveError = caught instanceof Error ? caught.message : "Image records could not be saved.";
              }

              if (saveError) {
                failures.push(saveError);
                try {
                  const { error: cleanupError } = await supabase.storage.from("product-images").remove(stored.map((item) => item.path));
                  if (cleanupError) failures.push(`Storage cleanup also needs attention: ${cleanupError.message}`);
                } catch (caught) {
                  failures.push(`Storage cleanup also needs attention: ${caught instanceof Error ? caught.message : "Could not remove unlinked images."}`);
                }
              } else {
                stored.forEach((item) => uploadedKeys.add(item.key));
              }
            }

            const uploadedCount = row.images.filter((file) => uploadedKeys.has(catalogImageFileKey(row.sourceRow, file))).length;
            const failedCountForProduct = row.images.length - uploadedCount;
            const report: ImageUploadReport = {
              source_row: row.sourceRow,
              product_name: row.name,
              uploaded_count: uploadedCount,
              failed_count: failedCountForProduct,
              message: failedCountForProduct === 0
                ? `${uploadedCount} image(s) uploaded successfully.`
                : uploadedCount > 0
                  ? `${uploadedCount} image(s) uploaded; ${failedCountForProduct} need retry. ${failures.join(" ")}`
                  : failures.join(" ") || "Image upload failed. Retry this product's images.",
            };
            setImageReports((current) => [...current.filter((item) => item.source_row !== report.source_row), report].sort((a, b) => a.source_row - b.source_row));
          }

          completedJobs += 1;
          setImageProgress({ completed: completedJobs, total: jobs.length });
        }
      }));
      setUploadedImageKeys(Array.from(uploadedKeys));
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Image upload could not be started.";
      for (const job of jobs) {
        const uploadedCount = job.row.images.filter((file) => uploadedKeys.has(catalogImageFileKey(job.row.sourceRow, file))).length;
        const failedCountForProduct = job.row.images.length - uploadedCount;
        if (failedCountForProduct > 0) {
          const report: ImageUploadReport = {
            source_row: job.row.sourceRow,
            product_name: job.row.name,
            uploaded_count: uploadedCount,
            failed_count: failedCountForProduct,
            message,
          };
          setImageReports((current) => [...current.filter((item) => item.source_row !== report.source_row), report].sort((a, b) => a.source_row - b.source_row));
        }
      }
      setUploadedImageKeys(Array.from(uploadedKeys));
    }
  }

  async function importRows() {
    const submit: CommitRow[] = [];
    const localFailures: Result[] = [];
    rows.forEach((row, index) => {
      const checked = checks[index];
      if (checked.issues.length) {
        localFailures.push({ source_row: row.sourceRow, status: "invalid", product_id: null, message: checked.issues.join(" ") });
      } else {
        submit.push({
          sourceRow: row.sourceRow, name: row.name, sku: row.sku, description: row.description,
          shortDescription: row.shortDescription, price: String(checked.price),
          compareAtPrice: checked.compareAtPrice === null ? "" : String(checked.compareAtPrice),
          category: row.category, subcategory: row.subcategory, quantity: String(checked.quantity),
          minimumOrderQuantity: String(checked.moq), lowStockThreshold: String(checked.threshold),
          isActive: parseStatus(row.statusRaw) ?? row.isActive,
        });
      }
    });
    if (!submit.length) { setError("There are no valid rows to import. Correct the highlighted issues first."); return; }
    setBusy(true); setError("");
    try {
      const response = await commitCatalogImport(submit);
      if (response.error) throw new Error(response.error);
      const combinedResults = [...(response.results ?? []), ...localFailures].sort((a, b) => a.source_row - b.source_row);
      setResults(combinedResults);
      await uploadImagesForCreatedProducts(combinedResults);
      setStage("done");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The import could not be completed.");
    } finally { setBusy(false); }
  }

  async function retryFailedImageUploads() {
    setBusy(true); setError("");
    try {
      await uploadImagesForCreatedProducts(results);
    } finally {
      setBusy(false);
    }
  }

  async function downloadCorrectedWorkbook() {
    setBusy(true); setError("");
    try {
      const exportRows = rows.map((row, index) => {
        const checked = checks[index];
        const status = parseStatus(row.statusRaw);
        return {
          name: row.name, sku: row.sku, description: row.description, shortDescription: row.shortDescription,
          price: checked.price === null ? row.price : String(checked.price),
          compareAtPrice: checked.compareAtPrice === null ? row.compareAtPrice : String(checked.compareAtPrice),
          category: row.category, subcategory: row.subcategory,
          quantity: checked.quantity === null ? row.quantity : String(checked.quantity),
          minimumOrderQuantity: checked.moq === null ? row.minimumOrderQuantity : String(checked.moq),
          lowStockThreshold: checked.threshold === null ? row.lowStockThreshold : String(checked.threshold),
          status: status === null ? row.statusRaw : status ? "Active" : "Inactive",
        };
      });
      const response = await fetch("/api/admin/catalog-upload/export", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rows: exportRows }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({})) as { error?: string };
        throw new Error(payload.error || "Could not create the corrected workbook.");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = "normalized-catalogue.xlsx"; anchor.click();
      URL.revokeObjectURL(url);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not download the corrected workbook.");
    } finally { setBusy(false); }
  }

  function downloadFailureReport() {
    const failures = results.filter((item) => item.status !== "created");
    const rowByNumber = new Map(rows.map((row) => [row.sourceRow, row]));
    const header = ["Source row", "Result", "Reason", "Product name", "SKU", "Description", "Short description", "Price", "Compare-at price", "Category", "Subcategory", "Initial stock", "MOQ", "Low-stock threshold", "Status"];
    const data = failures.map((item) => {
      const row = rowByNumber.get(item.source_row);
      return [String(item.source_row), item.status, item.message, row?.name ?? "", row?.sku ?? "", row?.description ?? "", row?.shortDescription ?? "", row?.price ?? "", row?.compareAtPrice ?? "", row?.category ?? "", row?.subcategory ?? "", row?.quantity ?? "", row?.minimumOrderQuantity ?? "", row?.lowStockThreshold ?? "", row?.statusRaw ?? ""];
    });
    const csv = [header, ...data].map((line) => line.map((value) => csvCell(String(value))).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "catalog-upload-failed-rows.csv"; anchor.click(); URL.revokeObjectURL(url);
  }

  function reset() {
    setStage("upload"); setFileName(""); setHeaders([]); setRawRows([]); setMapping(EMPTY_MAP); setRows([]);
    setCategories([]); setSubcategories([]); setExistingSkus([]); setResults([]); setImageReports([]); setUploadedImageKeys([]); setImageProgress({ completed: 0, total: 0 }); setError("");
  }

  return (
    <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs font-medium">
          {[{ key: "upload", label: "Upload" }, { key: "mapping", label: "Map columns" }, { key: "review", label: "Review data" }, { key: "images", label: "Product images" }, { key: "final-review", label: "Final review" }, { key: "done", label: "Import report" }].map((step, index, steps) => {
            const activeIndex = steps.findIndex((item) => item.key === stage);
            return <span key={step.key} className={`rounded-full px-3 py-1.5 ${activeIndex === index ? "bg-gray-950 text-white" : activeIndex > index ? "bg-emerald-50 text-emerald-800" : "bg-gray-100 text-gray-500"}`}>{index + 1}. {step.label}</span>;
          })}
        </div>
        {stage !== "upload" ? <button type="button" onClick={reset} className="text-sm font-medium text-gray-600 underline underline-offset-4">Start over</button> : null}
      </div>
      {error ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div> : null}

      {stage === "upload" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
          <div className="rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center sm:p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">⇧</div>
            <h2 className="mt-4 text-lg font-semibold text-gray-950">Upload a supplier catalogue</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-gray-600">Choose an .xlsx or .csv file. We will inspect the columns and suggest a mapping before importing anything.</p>
            <label className="mt-5 inline-flex cursor-pointer items-center rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800">
              {busy ? "Reading catalogue…" : "Choose file"}
              <input type="file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" className="sr-only" disabled={busy} onChange={(event) => uploadFile(event.currentTarget.files?.[0])} />
            </label>
            <p className="mt-3 text-xs text-gray-500">Maximum 10 MB and 250 product rows. Legacy .xls files are not supported.</p>
          </div>
          <div className="space-y-4">
            <div><h3 className="font-semibold text-gray-950">Start with a template</h3><p className="mt-1 text-sm text-gray-600">Use our standard columns or upload an existing supplier format.</p></div>
            <div className="flex flex-wrap gap-2">
              <a href="/api/admin/catalog-upload/template?format=xlsx" className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">Download Excel template</a>
              <a href="/api/admin/catalog-upload/template?format=csv" className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">Download CSV template</a>
            </div>
            <div className="rounded-lg border border-gray-200 p-4"><p className="text-sm font-semibold text-gray-900">Required fields</p><p className="mt-1 text-sm text-gray-600">Product name and price. Defaults: stock 0, MOQ 1, low-stock threshold 10, status Active.</p></div>
            <div className="rounded-lg border border-gray-200 p-4"><p className="text-sm font-semibold text-gray-900">Smart column mapping</p><p className="mt-1 text-sm text-gray-600">Recognizes common names such as Item, Product, MRP, Qty and Group. You can manually adjust every suggested match.</p></div>
          </div>
        </div>
      ) : null}

      {stage === "mapping" ? (
        <div className="space-y-5">
          <div><h2 className="text-lg font-semibold text-gray-950">Map supplier columns</h2><p className="mt-1 text-sm text-gray-600">{fileName} · {rawRows.length} product rows detected. Suggested matches have been selected where recognized.</p></div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {FIELDS.map((field) => <label key={field.key} className="block text-sm font-medium text-gray-700">{field.label} {field.required ? <span className="text-red-600">*</span> : <span className="text-xs font-normal text-gray-400">optional</span>}
              <select value={mapping[field.key] < 0 ? "" : String(mapping[field.key])} onChange={(event) => changeMapping(field.key, event.target.value)} className={fieldClass}>
                <option value="">— Do not import —</option>{headers.map((header, index) => <option key={`${header}-${index}`} value={String(index)}>{header}</option>)}
              </select>
            </label>)}
          </div>
          <div className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-900">Category and subcategory names are created automatically when needed. Matching existing records are reused, and inactive matches are reactivated. A subcategory is always attached to the category on the same row.</div>
          <div className="flex justify-end gap-2"><button type="button" onClick={reset} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700">Cancel</button><button type="button" onClick={generatePreview} className="rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white">Generate preview →</button></div>
        </div>
      ) : null}

      {stage === "review" ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold text-gray-950">Review and correct catalogue</h2><p className="mt-1 text-sm text-gray-600">Edit any value directly. Only rows marked Ready will be imported. Missing categories and subcategories are created automatically during import.</p></div><div className="flex gap-2 text-xs font-medium"><span className="rounded-full bg-gray-100 px-3 py-1.5 text-gray-700">{rows.length} rows</span><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-800">{readyCount} ready</span><span className="rounded-full bg-red-50 px-3 py-1.5 text-red-800">{needsFixCount} need fixes</span></div></div>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full min-w-[1580px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr>{["Row", "Product name *", "SKU", "Price *", "Category", "Subcategory", "Stock", "MOQ", "Low stock", "Status", "Validation"].map((label) => <th key={label} className="px-3 py-3">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-gray-100">{rows.map((row, index) => {
                const checked = checks[index];
                return <tr key={row.sourceRow} className="align-top">
                  <td className="px-3 py-3 font-mono text-xs text-gray-500">{row.sourceRow}</td>
                  <td className="px-3 py-3"><input aria-label={`Product name row ${row.sourceRow}`} className={cellClass} value={row.name} onChange={(event) => editRow(row.sourceRow, { name: event.target.value })} /></td>
                  <td className="px-3 py-3"><input aria-label={`SKU row ${row.sourceRow}`} className={cellClass} value={row.sku} onChange={(event) => editRow(row.sourceRow, { sku: event.target.value })} /></td>
                  <td className="px-3 py-3"><input aria-label={`Price row ${row.sourceRow}`} className={cellClass} value={row.price} onChange={(event) => editRow(row.sourceRow, { price: event.target.value })} /></td>
                  <td className="px-3 py-3"><input aria-label={`Category row ${row.sourceRow}`} list="catalog-category-list" className={cellClass} value={row.category} onChange={(event) => editRow(row.sourceRow, { category: event.target.value, subcategory: "" })} /></td>
                  <td className="px-3 py-3"><input aria-label={`Subcategory row ${row.sourceRow}`} list="catalog-subcategory-list" className={cellClass} value={row.subcategory} onChange={(event) => editRow(row.sourceRow, { subcategory: event.target.value })} /></td>
                  <td className="px-3 py-3"><input aria-label={`Initial stock row ${row.sourceRow}`} className={cellClass} value={row.quantity} onChange={(event) => editRow(row.sourceRow, { quantity: event.target.value })} /></td>
                  <td className="px-3 py-3"><input aria-label={`MOQ row ${row.sourceRow}`} className={cellClass} value={row.minimumOrderQuantity} onChange={(event) => editRow(row.sourceRow, { minimumOrderQuantity: event.target.value })} /></td>
                  <td className="px-3 py-3"><input aria-label={`Low-stock row ${row.sourceRow}`} className={cellClass} value={row.lowStockThreshold} onChange={(event) => editRow(row.sourceRow, { lowStockThreshold: event.target.value })} /></td>
                  <td className="px-3 py-3"><select aria-label={`Status row ${row.sourceRow}`} className={cellClass} value={parseStatus(row.statusRaw) === false ? "inactive" : parseStatus(row.statusRaw) === true ? "active" : ""} onChange={(event) => editRow(row.sourceRow, { statusRaw: event.target.value === "inactive" ? "Inactive" : "Active", isActive: event.target.value !== "inactive" })}><option value="active">Active</option><option value="inactive">Inactive</option><option value="">Invalid status</option></select></td>
                  <td className="px-3 py-3">{checked.issues.length === 0 ? <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">Ready</span> : <div className="max-w-xs rounded-lg bg-red-50 px-2.5 py-2 text-xs text-red-800"><strong>Needs correction</strong><ul className="mt-1 list-disc space-y-1 pl-4">{checked.issues.map((issue) => <li key={issue}>{issue}</li>)}</ul></div>}</td>
                </tr>;
              })}</tbody>
            </table>
          </div>
          <datalist id="catalog-category-list">{categories.map((item) => <option key={item.id} value={item.name} />)}</datalist>
          <datalist id="catalog-subcategory-list">{subcategories.map((item) => <option key={item.id} value={item.name} />)}</datalist>
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">Existing products are never overwritten. Duplicate SKUs are blocked. Missing categories and subcategories are created automatically for successful rows; matching existing records are reused. Defaults are stock 0, MOQ 1 and low-stock threshold 10.</div>
          <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setStage("mapping")} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700">← Back to mapping</button><button type="button" disabled={busy} onClick={downloadCorrectedWorkbook} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 disabled:opacity-50">{busy ? "Preparing…" : "Download normalized Excel"}</button></div><button type="button" disabled={busy || readyCount === 0} onClick={() => { setError(""); setStage("images"); }} className="rounded-lg bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">Continue to product images →</button></div>
        </div>
      ) : null}

      {stage === "images" ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-950">Assign product images</h2>
              <p className="mt-1 max-w-3xl text-sm text-gray-600">Drag images from your computer onto a product, or choose multiple files. Each product can have up to four images. Images are uploaded to Supabase only after you confirm the final import.</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-medium">
              <span className="rounded-full bg-gray-100 px-3 py-1.5 text-gray-700">{selectedImageCount} images selected</span>
              <span className="rounded-full bg-gray-100 px-3 py-1.5 text-gray-700">{formatCatalogImageBytes(selectedImageBytes)} / 300 MB</span>
            </div>
          </div>
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">Images are optional. Products can be imported without images and updated later. Supported formats: JPG, PNG, WebP and GIF. Maximum 10 MB per image and 300 MB per catalogue import.</div>
          <div className="grid gap-4 xl:grid-cols-2">
            {readyRows.map((row) => (
              <article key={row.sourceRow} className="space-y-3 rounded-xl border border-gray-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-950">{row.name}</p>
                    <p className="mt-1 text-xs text-gray-500">{row.sku ? `SKU: ${row.sku}` : "No SKU"} · {row.category || "Uncategorised"} · {row.price ? `₹${row.price}` : "Price pending"}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">Ready</span>
                </div>
                <ProductImageDropzone
                  files={row.images}
                  onAdd={(files) => addImages(row.sourceRow, files)}
                  onRemove={(index) => removeImage(row.sourceRow, index)}
                  onMove={(index, direction) => moveImage(row.sourceRow, index, direction)}
                  disabled={busy}
                />
              </article>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" disabled={busy} onClick={() => setStage("review")} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 disabled:opacity-50">← Back to catalogue review</button>
            <button type="button" disabled={busy || readyCount === 0} onClick={() => setStage("final-review")} className="rounded-lg bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40">Continue to final review →</button>
          </div>
        </div>
      ) : null}

      {stage === "final-review" ? (
        <div className="space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-950">Final catalogue review</h2>
            <p className="mt-1 text-sm text-gray-600">Check the product details and assigned images before importing. Products without images will still be created.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-gray-200 p-4"><p className="text-xs text-gray-500">Products ready</p><p className="mt-1 text-2xl font-semibold text-gray-950">{readyCount}</p></div>
            <div className="rounded-xl border border-gray-200 p-4"><p className="text-xs text-gray-500">Products with images</p><p className="mt-1 text-2xl font-semibold text-gray-950">{productsWithImages}</p></div>
            <div className="rounded-xl border border-gray-200 p-4"><p className="text-xs text-gray-500">Images to upload</p><p className="mt-1 text-2xl font-semibold text-gray-950">{selectedImageCount}</p></div>
            <div className="rounded-xl border border-gray-200 p-4"><p className="text-xs text-gray-500">Products without images</p><p className="mt-1 text-2xl font-semibold text-gray-950">{readyCount - productsWithImages}</p></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {readyRows.map((row) => (
              <article key={row.sourceRow} className="overflow-hidden rounded-xl border border-gray-200 bg-white p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0"><p className="truncate text-sm font-semibold text-gray-950">{row.name}</p><p className="mt-1 text-xs text-gray-500">{row.sku || "No SKU"} · ₹{row.price}</p></div>
                  <span className="shrink-0 text-xs text-gray-500">{row.images.length}/4 images</span>
                </div>
                <div className="mt-3 flex min-h-20 gap-2 overflow-x-auto">
                  {row.images.length ? row.images.map((file) => <ProductImagePreview key={`${file.name}-${file.size}-${file.lastModified}`} file={file} compact />) : <div className="flex min-h-20 w-full items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 text-xs text-gray-400">No product images</div>}
                </div>
              </article>
            ))}
          </div>
          {busy ? <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">Importing products and uploading images: {imageProgress.completed} of {imageProgress.total} product image groups processed. Keep this page open until the report appears.</div> : null}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" disabled={busy} onClick={() => setStage("images")} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 disabled:opacity-50">← Back to images</button>
            <button type="button" disabled={busy || readyCount === 0} onClick={importRows} className="rounded-lg bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">{busy ? "Importing products and images…" : `Confirm & import ${readyCount} products`}</button>
          </div>
        </div>
      ) : null}

      {stage === "done" ? (
        <div className="space-y-5">
          <div><h2 className="text-lg font-semibold text-gray-950">Import report</h2><p className="mt-1 text-sm text-gray-600">{fileName} · {results.length} rows processed.</p></div>
          <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-xl border border-gray-200 p-4"><p className="text-sm text-gray-500">Created</p><p className="mt-1 text-2xl font-semibold text-emerald-700">{createdCount}</p></div><div className="rounded-xl border border-gray-200 p-4"><p className="text-sm text-gray-500">Not imported</p><p className="mt-1 text-2xl font-semibold text-red-700">{failedCount}</p></div><div className="rounded-xl border border-gray-200 p-4"><p className="text-sm text-gray-500">Total rows</p><p className="mt-1 text-2xl font-semibold text-gray-950">{results.length}</p></div></div>
          {selectedImageCount > 0 ? (
            <div className="space-y-3 rounded-xl border border-gray-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold text-gray-950">Product image upload report</h3><p className="mt-1 text-xs text-gray-500">Images are stored in Supabase Storage and linked through product_images.</p></div><div className="flex gap-3 text-sm"><span className="font-medium text-emerald-700">{uploadedImageCount} uploaded</span><span className={failedImageCount ? "font-medium text-red-700" : "text-gray-500"}>{failedImageCount} failed</span></div></div>
              {imageProgress.total > 0 ? <p className="text-xs text-gray-500">Image groups processed: {imageProgress.completed}/{imageProgress.total}</p> : null}
              {imageReports.length > 0 ? <div className="max-h-64 space-y-2 overflow-auto">{imageReports.map((report) => <div key={report.source_row} className="flex flex-wrap items-start justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs"><div><p className="font-medium text-gray-900">Row {report.source_row}: {report.product_name}</p><p className="mt-1 text-gray-600">{report.message}</p></div><span className={report.failed_count ? "rounded-full bg-amber-100 px-2 py-1 font-medium text-amber-800" : "rounded-full bg-emerald-100 px-2 py-1 font-medium text-emerald-800"}>{report.failed_count ? "Retry needed" : "Complete"}</span></div>)}</div> : <p className="text-sm text-gray-500">No image uploads were required for the imported products.</p>}
              {results.some((item) => item.status !== "created" && (rows.find((row) => row.sourceRow === item.source_row)?.images.length ?? 0) > 0) ? <p className="text-xs text-amber-800">Images assigned to products that were not created were skipped. Correct and re-import those product rows before attaching their images.</p> : null}
              {failedImageCount > 0 ? <button type="button" disabled={busy} onClick={retryFailedImageUploads} className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-800 disabled:opacity-50">{busy ? "Retrying…" : "Retry failed image uploads"}</button> : null}
            </div>
          ) : null}
          <div className="max-h-[420px] overflow-auto rounded-xl border border-gray-200"><table className="w-full min-w-[680px] text-left text-sm"><thead className="sticky top-0 bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-4 py-3">Source row</th><th className="px-4 py-3">Result</th><th className="px-4 py-3">Details</th><th className="px-4 py-3">Product ID</th></tr></thead><tbody className="divide-y divide-gray-100">{results.map((item, index) => <tr key={`${item.source_row}-${index}`}><td className="px-4 py-3 font-mono text-xs">{item.source_row}</td><td className="px-4 py-3">{item.status === "created" ? <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">Created</span> : <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-800">{item.status === "invalid" ? "Needs correction" : "Failed"}</span>}</td><td className="px-4 py-3 text-gray-700">{item.message}</td><td className="px-4 py-3 font-mono text-xs text-gray-500">{item.product_id ?? "—"}</td></tr>)}</tbody></table></div>
          <div className="flex flex-wrap justify-between gap-3"><div className="flex flex-wrap gap-2">{failedCount > 0 ? <button type="button" onClick={downloadFailureReport} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700">Download failed rows CSV</button> : null}<a href="/admin/products" className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700">View products</a></div><button type="button" onClick={reset} className="rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white">Upload another catalogue</button></div>
        </div>
      ) : null}
    </section>
  );
}

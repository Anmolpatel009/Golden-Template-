"use client";

import { useEffect, useState } from "react";

export const MAX_CATALOG_IMAGES_PER_PRODUCT = 4;
export const MAX_CATALOG_IMAGE_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_CATALOG_IMAGE_TOTAL_BYTES = 300 * 1024 * 1024;
export const CATALOG_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

export function catalogImageFileKey(sourceRow: number, file: File): string {
  return `${sourceRow}:${file.name}:${file.size}:${file.lastModified}`;
}

export function formatCatalogImageBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ProductImagePreview({
  file,
  onRemove,
  compact = false,
}: {
  file: File;
  onRemove?: () => void;
  compact?: boolean;
}) {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className={`relative overflow-hidden rounded-lg border border-gray-200 bg-gray-100 ${compact ? "w-20 shrink-0" : "min-w-0"}`}>
      <div className="aspect-square">
        {previewUrl ? (
          // Object URLs are local previews only; uploaded images use Supabase public URLs.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewUrl} alt={file.name} className="h-full w-full object-cover" />
        ) : null}
      </div>
      <div className="truncate px-1.5 py-1 text-[10px] text-gray-600" title={file.name}>{file.name}</div>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${file.name}`}
          className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-gray-950/85 text-sm font-semibold text-white shadow hover:bg-red-700"
        >
          ×
        </button>
      ) : null}
    </div>
  );
}

export function ProductImageDropzone({
  files,
  onAdd,
  onRemove,
  onMove,
  disabled = false,
}: {
  files: File[];
  onAdd: (files: File[]) => void;
  onRemove: (index: number) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  disabled?: boolean;
}) {
  const [dragging, setDragging] = useState(false);
  const slots = Array.from({ length: MAX_CATALOG_IMAGES_PER_PRODUCT });

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (!disabled) onAdd(Array.from(event.dataTransfer.files));
      }}
      className={`rounded-xl border-2 border-dashed p-3 transition-colors ${dragging ? "border-indigo-500 bg-indigo-50" : "border-gray-200 bg-gray-50"} ${disabled ? "opacity-70" : ""}`}
    >
      <div className="grid grid-cols-4 gap-2">
        {slots.map((_, index) => {
          const file = files[index];
          return file ? (
            <div key={`${file.name}-${file.size}-${file.lastModified}`} className="min-w-0">
              <ProductImagePreview file={file} onRemove={disabled ? undefined : () => onRemove(index)} />
              {!disabled ? <div className="mt-1 flex justify-between gap-1">
                <button type="button" disabled={index === 0} onClick={() => onMove(index, -1)} className="rounded border border-gray-200 px-2 py-1 text-[10px] text-gray-600 disabled:opacity-30" aria-label={`Move image ${index + 1} left`}>←</button>
                <button type="button" disabled={index === files.length - 1} onClick={() => onMove(index, 1)} className="rounded border border-gray-200 px-2 py-1 text-[10px] text-gray-600 disabled:opacity-30" aria-label={`Move image ${index + 1} right`}>→</button>
              </div> : null}
            </div>
          ) : (
            <div key={`empty-${index}`} className="flex min-w-0 flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white px-1 py-3 text-center text-gray-400">
              <span className="text-xl leading-none">+</span>
              <span className="mt-1 text-[10px]">Image {index + 1}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-gray-500">{files.length} of {MAX_CATALOG_IMAGES_PER_PRODUCT} images</span>
        {!disabled && files.length < MAX_CATALOG_IMAGES_PER_PRODUCT ? (
          <label className="inline-flex cursor-pointer items-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-100">
            Choose images
            <input
              type="file"
              accept={CATALOG_IMAGE_MIME_TYPES.join(",")}
              multiple
              className="sr-only"
              onChange={(event) => {
                onAdd(Array.from(event.currentTarget.files ?? []));
                event.currentTarget.value = "";
              }}
            />
          </label>
        ) : null}
      </div>
      {!disabled ? <p className="mt-2 text-[11px] text-gray-500">Or drag and drop images here. JPG, PNG, WebP or GIF; max 10 MB each.</p> : null}
    </div>
  );
}

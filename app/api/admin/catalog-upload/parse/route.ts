import ExcelJS from "exceljs";
import { getAdminUser } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_DATA_ROWS = 250;
const MAX_COLUMNS = 50;
const FETCH_SIZE = 1000;

const ALIASES: Record<string, string[]> = {
  name: ["product name", "name", "item name", "item", "product", "product title", "title"],
  sku: ["sku", "item code", "product code", "item no", "item number", "code", "barcode", "part number"],
  description: ["description", "product description", "details", "full description", "long description"],
  short_description: ["short description", "summary", "short details"],
  price: ["price", "selling price", "mrp", "unit price", "rate", "sale price", "selling rate", "amount"],
  compare_at_price: ["compare at price", "compare price", "original price", "list price", "old price", "marked price"],
  category: ["category", "group", "product category", "main category", "product group"],
  subcategory: ["subcategory", "sub category", "sub-category", "sub group", "product subcategory"],
  quantity: ["initial stock", "stock", "qty", "quantity", "available stock", "inventory", "opening stock", "opening balance"],
  minimum_order_quantity: ["moq", "minimum order quantity", "minimum qty", "min qty", "minimum quantity"],
  low_stock_threshold: ["low stock threshold", "reorder level", "reorder point", "alert quantity", "low stock level"],
  status: ["status", "active", "is active", "publication status", "publish status"],
};

function normalizeHeader(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("en-IN")
    .replace(/[_\-./]+/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

function cellToText(value: unknown, cellText?: string): string {
  if (cellText && cellText.trim()) return cellText.trim();
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (["string", "number", "boolean"].includes(typeof value)) return String(value).trim();
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.text === "string") return record.text.trim();
    if (record.result !== undefined) return cellToText(record.result);
    if (typeof record.hyperlink === "string") return String(record.text ?? record.hyperlink).trim();
    if (Array.isArray(record.richText)) return record.richText.map((part) => String((part as Record<string, unknown>).text ?? "")).join("").trim();
  }
  return "";
}

function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const firstLine = text.split(/\r\n|\n|\r/, 1)[0] ?? "";
  let delimiter = ",";
  let best = -1;
  for (const candidate of [",", ";", "\t"]) {
    let count = 0;
    let inQuotes = false;
    for (let i = 0; i < firstLine.length; i += 1) {
      if (firstLine[i] === '"') {
        if (inQuotes && firstLine[i + 1] === '"') i += 1;
        else inQuotes = !inQuotes;
      } else if (!inQuotes && firstLine[i] === candidate) count += 1;
    }
    if (count > best) { best = count; delimiter = candidate; }
  }

  const output: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (char === '"') inQuotes = false;
      else field += char;
    } else if (char === '"' && field.length === 0) inQuotes = true;
    else if (char === delimiter) { row.push(field.trim()); field = ""; }
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field.trim()); field = "";
      if (row.some((item) => item !== "")) output.push(row);
      row = [];
    } else field += char;
  }
  row.push(field.trim());
  if (row.some((item) => item !== "")) output.push(row);
  return output;
}

function detectHeaderRow(rows: string[][]): number {
  let bestIndex = 0;
  let bestScore = -1;
  for (let rowIndex = 0; rowIndex < Math.min(rows.length, 15); rowIndex += 1) {
    const normalized = rows[rowIndex].map(normalizeHeader);
    const score = Object.values(ALIASES).filter((aliases) => normalized.some((value) => aliases.includes(value))).length;
    if (score > bestScore) { bestScore = score; bestIndex = rowIndex; }
  }
  if (bestScore > 0) return bestIndex;
  return Math.max(0, rows.findIndex((row) => row.some((value) => value.trim() !== "")));
}

function suggestMapping(headers: string[]): Record<string, number> {
  const mapping: Record<string, number> = {};
  for (const [field, aliases] of Object.entries(ALIASES)) {
    const index = headers.findIndex((header) => aliases.includes(normalizeHeader(header)));
    if (index >= 0) mapping[field] = index;
  }
  return mapping;
}

async function fetchExistingSkus(supabase: Awaited<ReturnType<typeof createClient>>): Promise<string[]> {
  const values: string[] = [];
  for (let offset = 0; ; offset += FETCH_SIZE) {
    const { data, error } = await supabase.from("products").select("sku").not("sku", "is", null).order("id").range(offset, offset + FETCH_SIZE - 1);
    if (error) throw new Error(`Could not check existing SKUs: ${error.message}`);
    const batch = (data ?? []) as Array<{ sku: string | null }>;
    values.push(...batch.map((item) => item.sku?.trim().toLocaleLowerCase("en-IN") ?? "").filter(Boolean));
    if (batch.length < FETCH_SIZE) break;
  }
  return [...new Set(values)];
}

export async function POST(request: Request) {
  try {
    const user = await getAdminUser();
    if (!user) return Response.json({ error: "Admin access required." }, { status: 401 });
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) return Response.json({ error: "Choose an Excel (.xlsx) or CSV file." }, { status: 400 });
    if (file.size === 0) return Response.json({ error: "The selected file is empty." }, { status: 400 });
    if (file.size > MAX_FILE_BYTES) return Response.json({ error: "File is larger than the 10 MB limit." }, { status: 413 });

    const extension = file.name.toLocaleLowerCase("en-IN").split(".").pop();
    let records: string[][];
    if (extension === "csv") {
      records = parseCsv(new TextDecoder("utf-8", { fatal: false }).decode(await file.arrayBuffer()));
    } else if (extension === "xlsx") {
      const bytes = Buffer.from(await file.arrayBuffer());
      if (bytes.subarray(0, 2).toString("hex") !== "504b") return Response.json({ error: "This file does not appear to be a valid .xlsx workbook." }, { status: 400 });
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(bytes as unknown as Parameters<typeof workbook.xlsx.load>[0]);
      const worksheet = workbook.worksheets.find((sheet) => sheet.state === "visible") ?? workbook.worksheets[0];
      if (!worksheet) return Response.json({ error: "No worksheet was found in this workbook." }, { status: 400 });
      records = [];
      worksheet.eachRow({ includeEmpty: false }, (row) => {
        const values: string[] = [];
        const maxColumn = Math.min(row.cellCount, MAX_COLUMNS);
        for (let columnIndex = 1; columnIndex <= maxColumn; columnIndex += 1) {
          const cell = row.getCell(columnIndex);
          values.push(cellToText(cell.value, cell.text));
        }
        if (values.some((value) => value.trim() !== "")) records.push(values);
      });
    } else {
      return Response.json({ error: "Unsupported file type. Upload .xlsx or .csv (not .xls or .xlsm)." }, { status: 415 });
    }

    if (records.length < 2) return Response.json({ error: "The file needs a header row and at least one product row." }, { status: 400 });
    const headerRowIndex = detectHeaderRow(records);
    const headers = records[headerRowIndex].slice(0, MAX_COLUMNS).map((value, index) => value.trim() || `Column ${index + 1}`);
    const rows = records.slice(headerRowIndex + 1).map((values, index) => ({
      sourceRow: headerRowIndex + index + 2,
      values: Array.from({ length: headers.length }, (_, columnIndex) => (values[columnIndex] ?? "").trim()),
    })).filter((row) => row.values.some((value) => value !== ""));

    if (!rows.length) return Response.json({ error: "No product rows were found below the header." }, { status: 400 });
    if (rows.length > MAX_DATA_ROWS) return Response.json({ error: `This V1 importer supports up to ${MAX_DATA_ROWS} product rows per file. Split the catalogue into smaller files.` }, { status: 400 });

    const supabase = await createClient();
    const [categoryResult, subcategoryResult, existingSkus] = await Promise.all([
      supabase.from("categories").select("id, name, slug, is_active").order("name"),
      supabase.from("subcategories").select("id, category_id, name, slug, is_active").order("name"),
      fetchExistingSkus(supabase),
    ]);
    if (categoryResult.error) throw new Error(`Could not load categories: ${categoryResult.error.message}`);
    if (subcategoryResult.error) throw new Error(`Could not load subcategories: ${subcategoryResult.error.message}`);

    return Response.json({
      fileName: file.name,
      headers,
      rows,
      suggestedMapping: suggestMapping(headers),
      categories: categoryResult.data ?? [],
      subcategories: subcategoryResult.data ?? [],
      existingSkus,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to read this catalogue.";
    return Response.json({ error: message }, { status: 500 });
  }
}

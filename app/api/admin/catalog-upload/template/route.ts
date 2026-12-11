import ExcelJS from "exceljs";
import { getAdminUser } from "@/lib/admin/auth";

export const runtime = "nodejs";

const HEADERS = ["Product Name", "SKU", "Description", "Short Description", "Price", "Compare At Price", "Category", "Subcategory", "Initial Stock", "MOQ", "Low Stock Threshold", "Status"];
const SAMPLE = ["Jute Tote Bag", "JUTE-TOTE-001", "Reusable natural jute tote bag", "Everyday jute carry bag", "450", "599", "Jute Bags", "Everyday Bags", "120", "10", "15", "Active"];
const csvEscape = (value: string) => `"${value.replace(/"/g, '""')}"`;

export async function GET(request: Request) {
  const user = await getAdminUser();
  if (!user) return new Response("Admin access required.", { status: 401 });
  const format = new URL(request.url).searchParams.get("format") === "xlsx" ? "xlsx" : "csv";
  if (format === "csv") {
    return new Response(`\uFEFF${HEADERS.map(csvEscape).join(",")}\r\n`, {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="catalog-upload-template.csv"', "Cache-Control": "no-store" },
    });
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Admin Panel";
  workbook.subject = "Product catalogue import template";
  const products = workbook.addWorksheet("Products");
  products.addRow(HEADERS);
  products.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  products.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF111827" } };
  products.views = [{ state: "frozen", ySplit: 1 }];
  products.autoFilter = { from: "A1", to: "L1" };
  products.columns = [{ width: 26 }, { width: 20 }, { width: 38 }, { width: 30 }, { width: 16 }, { width: 20 }, { width: 22 }, { width: 22 }, { width: 16 }, { width: 12 }, { width: 22 }, { width: 14 }];

  const instructions = workbook.addWorksheet("Instructions");
  instructions.columns = [{ width: 28 }, { width: 92 }];
  instructions.addRows([
    ["Catalog Upload Template", "Fill the Products sheet, then upload this workbook in Admin → Catalog upload."],
    ["Required fields", "Product Name and Price. Optional defaults: stock 0, MOQ 1, low-stock threshold 10, status Active."],
    ["Category matching", "Use an existing active category name. Subcategory must belong to the selected category. Categories are not created by this importer."],
    ["SKU", "Optional, but a supplied SKU must be unique. Existing SKUs are flagged; products are never overwritten."],
    ["Price", "Use numbers such as 450 or 450.50. Currency symbols and thousands separators are accepted when unambiguous."],
    ["Status", "Use Active or Inactive. Blank status defaults to Active."],
    ["Example row", "Illustrative example only; copy it into Products only after replacing it with your own data."],
    ["Product Name", SAMPLE[0]], ["SKU", SAMPLE[1]], ["Description", SAMPLE[2]], ["Short Description", SAMPLE[3]],
    ["Price", SAMPLE[4]], ["Compare At Price", SAMPLE[5]], ["Category", SAMPLE[6]], ["Subcategory", SAMPLE[7]],
    ["Initial Stock", SAMPLE[8]], ["MOQ", SAMPLE[9]], ["Low Stock Threshold", SAMPLE[10]], ["Status", SAMPLE[11]],
  ]);
  instructions.getRow(1).font = { bold: true, size: 14 };
  for (const rowIndex of [2, 3, 4, 5, 6, 7]) instructions.getRow(rowIndex).font = { bold: true };
  instructions.views = [{ state: "frozen", ySplit: 1 }];

  const buffer = await workbook.xlsx.writeBuffer();
  return new Response(new Uint8Array(buffer), {
    headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": 'attachment; filename="catalog-upload-template.xlsx"', "Cache-Control": "no-store" },
  });
}

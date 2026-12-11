import ExcelJS from "exceljs";
import { getAdminUser } from "@/lib/admin/auth";

export const runtime = "nodejs";

const MAX_ROWS = 250;
const HEADERS = ["Product Name", "SKU", "Description", "Short Description", "Price", "Compare At Price", "Category", "Subcategory", "Initial Stock", "MOQ", "Low Stock Threshold", "Status"];
const FIELDS = ["name", "sku", "description", "shortDescription", "price", "compareAtPrice", "category", "subcategory", "quantity", "minimumOrderQuantity", "lowStockThreshold", "status"] as const;
const LIMITS: Record<(typeof FIELDS)[number], number> = {
  name: 255, sku: 120, description: 10000, shortDescription: 500, price: 80, compareAtPrice: 80,
  category: 255, subcategory: 255, quantity: 30, minimumOrderQuantity: 30, lowStockThreshold: 30, status: 40,
};

function safeText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const user = await getAdminUser();
  if (!user) return Response.json({ error: "Admin access required." }, { status: 401 });

  try {
    const payload = await request.json() as { rows?: unknown };
    if (!Array.isArray(payload.rows) || payload.rows.length < 1 || payload.rows.length > MAX_ROWS) {
      return Response.json({ error: `Export between 1 and ${MAX_ROWS} catalogue rows.` }, { status: 400 });
    }

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Admin Panel";
    workbook.subject = "Normalized product catalogue";
    const sheet = workbook.addWorksheet("Products");
    sheet.addRow(HEADERS);
    for (const raw of payload.rows) {
      const row = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
      sheet.addRow(FIELDS.map((field) => safeText(row[field], LIMITS[field])));
    }
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF111827" } };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.autoFilter = { from: "A1", to: "L1" };
    sheet.columns = [{ width: 26 }, { width: 20 }, { width: 38 }, { width: 30 }, { width: 16 }, { width: 20 }, { width: 22 }, { width: 22 }, { width: 16 }, { width: 12 }, { width: 22 }, { width: 14 }];

    const buffer = await workbook.xlsx.writeBuffer();
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="normalized-catalogue.xlsx"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create the normalized workbook.";
    return Response.json({ error: message }, { status: 400 });
  }
}

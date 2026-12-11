import { createClient } from "@/lib/supabase/server";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const FETCH_SIZE = 1000;

export type InventoryStatus = "all" | "healthy" | "low" | "out" | "missing" | "over-reserved";

export type InventoryFilters = {
  search?: string;
  categoryId?: string;
  status?: InventoryStatus;
  page?: number;
  pageSize?: number;
};

type InventoryRelation = {
  id: string;
  quantity: number;
  reserved_quantity: number;
  low_stock_threshold: number;
  updated_at: string;
} | null;

type ProductRow = {
  id: string;
  name: string;
  sku: string | null;
  is_active: boolean;
  category_id: string | null;
  minimum_order_quantity: number;
  created_at: string;
  inventory: InventoryRelation | InventoryRelation[];
};

function oneInventory(value: ProductRow["inventory"]): InventoryRelation {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function calculateStatus(inventory: InventoryRelation): InventoryStatus {
  if (!inventory) return "missing";
  if (inventory.reserved_quantity > inventory.quantity) return "over-reserved";
  const available = inventory.quantity - inventory.reserved_quantity;
  if (available <= 0) return "out";
  if (available <= inventory.low_stock_threshold) return "low";
  return "healthy";
}

function normalizeProduct(row: ProductRow, categoryName: string | null) {
  const inventory = oneInventory(row.inventory);
  const availableStock = inventory
    ? Math.max(0, inventory.quantity - inventory.reserved_quantity)
    : null;

  return {
    ...row,
    inventory,
    category_name: categoryName,
    available_stock: availableStock,
    status: calculateStatus(inventory),
  };
}

export async function getAdminInventory(filters: InventoryFilters = {}) {
  const supabase = await createClient();
  const pageSize = Number.isSafeInteger(filters.pageSize) && (filters.pageSize ?? 0) > 0
    ? Math.min(filters.pageSize as number, 100)
    : 25;
  const requestedPage = Number.isSafeInteger(filters.page) && (filters.page ?? 0) > 0
    ? filters.page as number
    : 1;

  const [categoryResult, productRows] = await Promise.all([
    supabase.from("categories").select("id, name").order("name"),
    (async () => {
      const rows: ProductRow[] = [];
      for (let offset = 0; ; offset += FETCH_SIZE) {
        const { data, error } = await supabase
          .from("products")
          .select(`
            id,
            name,
            sku,
            is_active,
            category_id,
            minimum_order_quantity,
            created_at,
            inventory (
              id,
              quantity,
              reserved_quantity,
              low_stock_threshold,
              updated_at
            )
          `)
          .order("name", { ascending: true })
          .order("id", { ascending: true })
          .range(offset, offset + FETCH_SIZE - 1);

        if (error) throw new Error(`Failed to load inventory products: ${error.message}`);
        const batch = (data ?? []) as ProductRow[];
        rows.push(...batch);
        if (batch.length < FETCH_SIZE) break;
      }
      return rows;
    })(),
  ]);

  if (categoryResult.error) {
    throw new Error(`Failed to load inventory categories: ${categoryResult.error.message}`);
  }

  const categoryNames = new Map((categoryResult.data ?? []).map((item) => [item.id, item.name]));
  const allRows = productRows.map((row) => normalizeProduct(row, row.category_id ? categoryNames.get(row.category_id) ?? null : null));

  const search = filters.search?.trim().toLocaleLowerCase("en-IN").slice(0, 100) ?? "";
  const categoryId = filters.categoryId && UUID_PATTERN.test(filters.categoryId) ? filters.categoryId : "";
  const status = filters.status ?? "all";

  const summary = {
    totalProducts: allRows.length,
    trackedProducts: allRows.filter((row) => row.inventory !== null).length,
    lowStock: allRows.filter((row) => row.status === "low").length,
    outOfStock: allRows.filter((row) => row.status === "out").length,
    missingRecords: allRows.filter((row) => row.status === "missing").length,
    overReserved: allRows.filter((row) => row.status === "over-reserved").length,
  };

  let filtered = allRows;
  if (search) {
    filtered = filtered.filter((row) =>
      row.name.toLocaleLowerCase("en-IN").includes(search) ||
      (row.sku ?? "").toLocaleLowerCase("en-IN").includes(search)
    );
  }
  if (categoryId) filtered = filtered.filter((row) => row.category_id === categoryId);
  if (status !== "all") filtered = filtered.filter((row) => row.status === status);

  filtered.sort((a, b) => {
    const aTime = a.inventory ? Date.parse(a.inventory.updated_at) || 0 : 0;
    const bTime = b.inventory ? Date.parse(b.inventory.updated_at) || 0 : 0;
    return bTime - aTime || a.name.localeCompare(b.name, "en-IN");
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * pageSize;

  return {
    rows: filtered.slice(start, start + pageSize),
    categories: categoryResult.data ?? [],
    summary,
    total,
    page,
    pageSize,
    totalPages,
  };
}

export async function getInventoryProduct(productId: string) {
  if (!UUID_PATTERN.test(productId)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      sku,
      is_active,
      category_id,
      minimum_order_quantity,
      inventory (
        id,
        quantity,
        reserved_quantity,
        low_stock_threshold,
        updated_at
      )
    `)
    .eq("id", productId)
    .maybeSingle();

  if (error) throw new Error(`Failed to load product inventory: ${error.message}`);
  if (!data) return null;

  const row = data as ProductRow;
  let categoryName: string | null = null;
  if (row.category_id) {
    const { data: category, error: categoryError } = await supabase
      .from("categories")
      .select("name")
      .eq("id", row.category_id)
      .maybeSingle();
    if (categoryError) throw new Error(`Failed to load category: ${categoryError.message}`);
    categoryName = category?.name ?? null;
  }

  return normalizeProduct(row, categoryName);
}

export async function getInventoryHistory(productId: string) {
  if (!UUID_PATTERN.test(productId)) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inventory_adjustments")
    .select("id, product_id, quantity_change, quantity_before, quantity_after, reason, created_by, created_at")
    .eq("product_id", productId)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) throw new Error(`Failed to load inventory history: ${error.message}`);
  return data ?? [];
}

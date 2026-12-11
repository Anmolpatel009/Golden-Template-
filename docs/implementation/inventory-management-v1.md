# Inventory Management V1

## Scope

- Protected inventory overview for all products, including inactive products.
- Search by product name or SKU, category filter, and stock-state filter.
- Summary counts for tracked products, low stock, out of stock, missing inventory records, and over-reserved stock.
- Per-product detail view showing on-hand, reserved, available, threshold, and recent stock adjustment history.
- Stock increases/decreases through the existing `public.adjust_inventory` RPC only.
- Editable low-stock threshold through an admin-authorized server action and existing RLS.
- Explicit zero-stock initialization for products that have no inventory row.

## Stock definitions

- On hand: `inventory.quantity`.
- Reserved: `inventory.reserved_quantity`.
- Available: `max(0, quantity - reserved_quantity)` for display.
- Low stock: available quantity is greater than zero and less than or equal to `low_stock_threshold`.
- Out of stock: available quantity is zero.
- Over-reserved: `reserved_quantity > quantity`; surfaced as a data-integrity warning.

## Security and data integrity

- Inventory routes call `getAdminUser()` and redirect unauthenticated/non-admin users.
- Server actions independently check `getAdminUser()`.
- `adjust_inventory` remains the only quantity-changing pathway; its database function locks the inventory row and inserts `inventory_adjustments` in the same transaction.
- The companion migration strengthens that function so an adjustment cannot reduce on-hand below already reserved quantity.
- Low-stock threshold updates use the existing admin-only inventory RLS policy and do not create fake stock movement history.
- No service-role key or secret is used in the application.

## Notes

- Adjustment history displays the first 100 rows and identifies the actor by a shortened user UUID because the current inventory-adjustments table stores `created_by` as UUID only.
- Threshold changes are not represented as stock movements; the schema has no separate threshold-change audit table.
- Products without an inventory row are shown explicitly. Initialization creates a zero-quantity inventory row with threshold 10 and does not fabricate an adjustment record.
- Product merchandising order is not changed by this module.

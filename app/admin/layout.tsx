// ADMIN_WORKSPACE_HOME_V1
import { existsSync } from "node:fs";
import { join } from "node:path";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/admin-shell";
import { getAdminUser } from "@/lib/admin/auth";
import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const admin = await getAdminUser();

  if (!admin) {
    redirect("/login?next=%2Fadmin");
  }

  // Inventory is an optional installed module. Hide its navigation item until its route exists.
  const inventoryEnabled =
    existsSync(join(process.cwd(), "app", "admin", "inventory", "page.tsx")) ||
    existsSync(join(process.cwd(), ".next", "server", "app", "admin", "inventory", "page.js"));

  return (
    <AdminShell adminEmail={admin.email ?? null} inventoryEnabled={inventoryEnabled}>
      {children}
    </AdminShell>
  );
}

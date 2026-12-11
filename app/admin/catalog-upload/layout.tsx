import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";

export default async function CatalogUploadLayout({ children }: { children: ReactNode }) {
  const user = await getAdminUser();
  if (!user) redirect("/login?next=%2Fadmin%2Fcatalog-upload");
  return children;
}

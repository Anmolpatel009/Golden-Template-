import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";

export default async function CategoriesLayout({ children }: { children: ReactNode }) {
  const user = await getAdminUser();
  if (!user) redirect("/login?next=%2Fadmin%2Fcategories");
  return children;
}

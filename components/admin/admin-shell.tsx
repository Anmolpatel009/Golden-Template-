"use client";

// ADMIN_WORKSPACE_HOME_V1

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

type AdminShellProps = {
  children: ReactNode;
  adminEmail?: string | null;
  inventoryEnabled?: boolean;
};

type NavigationProps = {
  pathname: string;
  inventoryEnabled: boolean;
  onNavigate?: () => void;
};

const overviewItem = { href: "/admin", label: "Overview", icon: "⌂" };

function Navigation({ pathname, inventoryEnabled, onNavigate }: NavigationProps) {
  const catalogItems = [
    { href: "/admin/products", label: "Products", icon: "▦" },
    { href: "/admin/categories", label: "Categories", icon: "◇" },
    ...(inventoryEnabled
      ? [{ href: "/admin/inventory", label: "Inventory", icon: "▤" }]
      : []),
    { href: "/admin/catalog-upload", label: "Catalog upload", icon: "⇧" },
  ];

  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  const linkClass = (active: boolean) =>
    [
      "group flex min-h-10 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
      active
        ? "border border-white/10 bg-white/10 text-white shadow-sm"
        : "border border-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white",
    ].join(" ");

  return (
    <nav aria-label="Admin navigation" className="flex flex-col gap-6">
      <div>
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Workspace
        </p>
        <Link
          href={overviewItem.href}
          onClick={onNavigate}
          aria-current={isActive(overviewItem.href) ? "page" : undefined}
          className={linkClass(isActive(overviewItem.href))}
        >
          <span className="w-5 text-center text-lg leading-none text-slate-300">{overviewItem.icon}</span>
          <span>{overviewItem.label}</span>
        </Link>
      </div>

      <div>
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Catalog
        </p>
        <div className="flex flex-col gap-1">
          {catalogItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={linkClass(active)}
              >
                <span className="w-5 text-center text-base leading-none text-slate-300">{item.icon}</span>
                <span>{item.label}</span>
                {active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-300" /> : null}
              </Link>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Storefront
        </p>
        <Link
          href="/admin/storefront"
          onClick={onNavigate}
          aria-current={isActive("/admin/storefront") ? "page" : undefined}
          className={linkClass(isActive("/admin/storefront"))}
        >
          <span className="w-5 text-center text-base leading-none text-slate-300">◈</span>
          <span>Storefront setup</span>
          {isActive("/admin/storefront") ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-300" /> : null}
        </Link>
      </div>

      <div>
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Operations
        </p>
        <div className="flex flex-col gap-1">
          {[{ label: "Order management", icon: "▣" }, { label: "Customer management", icon: "♙" }].map((item) => (
            <div
              key={item.label}
              aria-disabled="true"
              title={`${item.label} is planned for the next development phase`}
              className="flex min-h-10 cursor-not-allowed items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm text-slate-500"
            >
              <span className="w-5 text-center text-base leading-none">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              <span className="rounded-md border border-white/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                Next
              </span>
            </div>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default function AdminShell({
  children,
  adminEmail,
  inventoryEnabled = false,
}: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-slate-800 bg-[#101827] text-white lg:flex">
        <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-500 text-sm font-black text-slate-950 shadow-lg shadow-cyan-950/30">
            GA
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-white">Global Admin</p>
            <p className="mt-0.5 text-[11px] text-slate-400">Store workspace</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-6">
          <Navigation pathname={pathname} inventoryEnabled={inventoryEnabled} />
        </div>
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.05] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white">
              AD
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white">Administrator</p>
              <p className="truncate text-[11px] text-slate-400">{adminEmail || "Admin account"}</p>
            </div>
            <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-emerald-400" title="Authenticated" />
          </div>
        </div>
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-slate-950/50"
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(86vw,300px)] flex-col bg-[#101827] text-white shadow-2xl">
            <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-500 text-sm font-black text-slate-950">GA</div>
                <div>
                  <p className="text-sm font-semibold">Global Admin</p>
                  <p className="text-[11px] text-slate-400">Store workspace</p>
                </div>
              </div>
              <button type="button" onClick={() => setMobileOpen(false)} className="rounded-lg px-2 py-1 text-xl text-slate-300 hover:bg-white/10" aria-label="Close menu">×</button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-6">
              <Navigation pathname={pathname} inventoryEnabled={inventoryEnabled} onNavigate={() => setMobileOpen(false)} />
            </div>
            <div className="border-t border-white/10 p-4 text-xs text-slate-400">{adminEmail || "Admin account"}</div>
          </aside>
        </div>
      ) : null}

      <div className="min-h-screen lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="Open navigation"
            >
              <span className="text-lg">☰</span>
            </button>
            <div>
              <p className="text-sm font-semibold text-slate-900">Admin workspace</p>
              <p className="hidden text-[11px] text-slate-500 sm:block">Manage your store from one place</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-medium text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Secure workspace
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

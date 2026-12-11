// ADMIN_WORKSPACE_HOME_V1
import { existsSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";

const modules = [
  {
    href: "/admin/products",
    code: "01",
    title: "Product management",
    description: "Create, review and manage the products available in your store.",
    action: "Open products",
    accent: "from-blue-500/10 to-cyan-400/5",
  },
  {
    href: "/admin/categories",
    code: "02",
    title: "Categories & subcategories",
    description: "Organize your catalogue into categories and subcategories.",
    action: "Manage categories",
    accent: "from-violet-500/10 to-fuchsia-400/5",
  },
  {
    href: "/admin/catalog-upload",
    code: "03",
    title: "Catalog upload",
    description: "Import supplier spreadsheets with column mapping, validation and preview.",
    action: "Upload catalogue",
    accent: "from-emerald-500/10 to-teal-400/5",
  },
];

const inventoryModule = {
  href: "/admin/inventory",
  code: "04",
  title: "Inventory management",
  description: "Monitor stock levels, adjust quantities and review inventory history.",
  action: "Open inventory",
  accent: "from-amber-500/10 to-orange-400/5",
};

const quickActions = [
  { href: "/admin/products/new", title: "Add a product", description: "Create one product manually", icon: "+" },
  { href: "/admin/categories/new", title: "Add a category", description: "Create a catalogue category", icon: "◇" },
  { href: "/admin/catalog-upload", title: "Bulk upload", description: "Import products from a file", icon: "⇧" },
];

export default function AdminHomePage() {
  const inventoryEnabled =
    existsSync(join(process.cwd(), "app", "admin", "inventory", "page.tsx")) ||
    existsSync(join(process.cwd(), ".next", "server", "app", "admin", "inventory", "page.js"));
  const availableModules = inventoryEnabled ? [...modules, inventoryModule] : modules;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[28px] bg-[#142235] px-6 py-8 text-white shadow-xl shadow-slate-900/10 sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="relative max-w-3xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-300">Store control center</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Your store, under control.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
            Manage your product catalogue, organize categories and bring supplier spreadsheets into one consistent workflow.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/admin/products/new" className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-cyan-50">
              + Add product
            </Link>
            <Link href="/admin/catalog-upload" className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10">
              Upload catalogue <span className="ml-2">→</span>
            </Link>
          </div>
        </div>
        <div className="relative mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-5 text-[11px] text-slate-300 sm:mt-10">
          <span className="rounded-full bg-white/10 px-3 py-1.5">Product operations</span>
          <span className="rounded-full bg-white/10 px-3 py-1.5">Catalogue organization</span>
          <span className="rounded-full bg-white/10 px-3 py-1.5">Bulk import workflow</span>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Available now</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">Your workspace modules</h2>
            <p className="mt-1 text-sm text-slate-500">Choose a module to continue managing your store.</p>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700">Core catalogue active</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {availableModules.map((module) => (
            <Link key={module.href} href={module.href} className={`group rounded-2xl border border-slate-200 bg-gradient-to-br ${module.accent} bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md`}>
              <div className="flex items-start justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/80 bg-white/80 text-xs font-bold text-slate-600 shadow-sm">{module.code}</span>
                <span className="text-lg text-slate-400 transition group-hover:translate-x-1 group-hover:text-slate-700">↗</span>
              </div>
              <h3 className="mt-5 text-base font-semibold text-slate-900">{module.title}</h3>
              <p className="mt-2 min-h-[44px] text-sm leading-5 text-slate-600">{module.description}</p>
              <p className="mt-5 text-sm font-semibold text-slate-800">{module.action} <span className="ml-1">→</span></p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Shortcuts</p>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">Quick actions</h2>
            </div>
            <span className="text-xs text-slate-400">Common tasks</span>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {quickActions.map((action) => (
              <Link key={action.href} href={action.href} className="group flex items-center gap-3 py-4 first:pt-2 last:pb-1">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-lg font-medium text-slate-700 transition group-hover:bg-slate-900 group-hover:text-white">{action.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-800">{action.title}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">{action.description}</span>
                </span>
                <span className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-slate-800">→</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Next development phase</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">Store operations</h2>
          <p className="mt-2 text-sm leading-5 text-slate-500">These modules are planned next. They will become active in the sidebar after their workflows are implemented.</p>
          <div className="mt-5 space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-200 p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">▣</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-slate-800">Order management</span>
                <span className="block text-xs text-slate-500">Orders, fulfilment and status tracking</span>
              </span>
              <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700">Next</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-200 p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-700">♙</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-slate-800">Customer management</span>
                <span className="block text-xs text-slate-500">Customer profiles and purchase history</span>
              </span>
              <span className="rounded-full bg-violet-50 px-2 py-1 text-[10px] font-semibold text-violet-700">Planned</span>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 pt-4 text-xs text-slate-400">
        Global Admin · Store management workspace
      </footer>
    </div>
  );
}

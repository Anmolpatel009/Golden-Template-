"use client";

import { useEffect, useState, useTransition } from "react";
import {
  publishStorefrontDraftAction,
  saveStorefrontDraftAction,
} from "../actions";
import {
  DEFAULT_STOREFRONT_CONFIG,
  type StorefrontConfig,
} from "@/lib/storefront/config-types";

type Props = {
  initialConfig: StorefrontConfig;
  updatedAt: string | null;
};

type SectionKey = "brand" | "colors" | "navigation" | "hero" | "editorial" | "story" | "footer" | "seo" | "visibility";
type FieldKey = string;

function setNested(
  source: StorefrontConfig,
  section: SectionKey,
  key: FieldKey,
  value: string | boolean | number,
): StorefrontConfig {
  return {
    ...source,
    [section]: {
      ...source[section],
      [key]: value,
    },
  } as StorefrontConfig;
}

function TextField({
  label, value, onChange, placeholder, type = "text",
}: {
  label: string; value: string; onChange: (value: string) => void;
  placeholder?: string; type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      <input
        type={type}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
      />
    </label>
  );
}

function TextAreaField({
  label, value, onChange, rows = 3,
}: {
  label: string; value: string; onChange: (value: string) => void; rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      <textarea
        value={value ?? ""}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
        className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
      />
    </label>
  );
}

function ToggleField({
  label, checked, onChange,
}: {
  label: string; checked: boolean; onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 accent-slate-900"
      />
    </label>
  );
}

export function StorefrontConfigStudio({ initialConfig, updatedAt }: Props) {
  const [config, setConfig] = useState<StorefrontConfig>(initialConfig ?? DEFAULT_STOREFRONT_CONFIG);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => setConfig(initialConfig), [initialConfig]);

  function update(section: SectionKey, key: string, value: string | boolean | number) {
    setConfig((current) => setNested(current, section, key, value));
  }

  function moveSection(section: StorefrontConfig["sectionOrder"][number], direction: -1 | 1) {
    setConfig((current) => {
      const order = [...current.sectionOrder];
      const index = order.indexOf(section);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= order.length) return current;
      [order[index], order[target]] = [order[target], order[index]];
      return { ...current, sectionOrder: order };
    });
  }

  function updateLink(section: "navigation" | "footer", index: number, key: "label" | "href" | "enabled", value: string | boolean) {
    setConfig((current) => ({
      ...current,
      [section]: {
        ...current[section],
        customLinks: current[section].customLinks.map((link, linkIndex) =>
          linkIndex === index ? { ...link, [key]: value } : link,
        ),
      },
    }));
  }

  function addLink(section: "navigation" | "footer") {
    setConfig((current) => ({
      ...current,
      [section]: {
        ...current[section],
        customLinks: [...current[section].customLinks, { label: "New link", href: "/shop", enabled: true }],
      },
    }));
  }

  function removeLink(section: "navigation" | "footer", index: number) {
    setConfig((current) => ({
      ...current,
      [section]: {
        ...current[section],
        customLinks: current[section].customLinks.filter((_, linkIndex) => linkIndex !== index),
      },
    }));
  }

  function runSave() {
    setMessage("");
    setError("");
    startTransition(async () => {
      try {
        const result = await saveStorefrontDraftAction(config);
        setMessage(result.message);
      } catch (saveError) {
        setError(saveError instanceof Error ? saveError.message : "Unable to save draft.");
      }
    });
  }

  function runPublish() {
    setMessage("");
    setError("");
    startTransition(async () => {
      try {
        await saveStorefrontDraftAction(config);
        const result = await publishStorefrontDraftAction();
        setMessage(result.message);
      } catch (publishError) {
        setError(publishError instanceof Error ? publishError.message : "Unable to publish storefront.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Storefront / Master Theme</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Storefront setup</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">Edit the brand, visual identity and homepage content for the Apparel Master Theme. Save drafts without changing the live storefront, then publish when ready.</p>
          {updatedAt ? <p className="mt-2 text-xs text-slate-400">Last saved: {new Date(updatedAt).toLocaleString()}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/" target="_blank" rel="noreferrer" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Open live store ↗</a>
          <button type="button" onClick={runSave} disabled={isPending} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 disabled:opacity-50">{isPending ? "Saving…" : "Save draft"}</button>
          <button type="button" onClick={runPublish} disabled={isPending} className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50">{isPending ? "Publishing…" : "Publish changes ↗"}</button>
        </div>
      </div>

      {message ? <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</div> : null}
      {error ? <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5"><h2 className="text-lg font-semibold">Brand identity</h2><p className="text-sm text-slate-500">These details appear in the header, footer and browser metadata.</p></div>
            <div className="grid gap-4 md:grid-cols-2">
              <TextField label="Store name" value={config.brand.name} onChange={(v) => update("brand","name",v)} placeholder="Your business name"/>
              <TextField label="Brand tagline" value={config.brand.tagline} onChange={(v) => update("brand","tagline",v)} placeholder="APPAREL · CLOTHING"/>
              <div className="md:col-span-2"><TextField label="Logo image URL" value={config.brand.logoUrl} onChange={(v) => update("brand","logoUrl",v)} placeholder="https://… or a public Supabase Storage URL"/></div>
              <div className="md:col-span-2"><ToggleField label="Show announcement strip" checked={config.brand.announcementEnabled} onChange={(v) => update("brand","announcementEnabled",v)}/></div>
              <div className="md:col-span-2"><TextField label="Announcement message" value={config.brand.announcementText} onChange={(v) => update("brand","announcementText",v)} placeholder="Your delivery, launch or collection message"/></div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5"><h2 className="text-lg font-semibold">Visual identity</h2><p className="text-sm text-slate-500">Control the main palette while preserving the approved master layout.</p></div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {([
                ["background","Page background"],["paper","Card / surface"],["ink","Main text"],["muted","Muted text"],["olive","Olive"],["teal","Teal"],["clay","Terracotta"],["gold","Gold"],["soft","Soft neutral"],["pale","Pale tint"],["line","Borders"],
              ] as const).map(([key,label]) => (
                <label key={key} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
                  <input type="color" value={config.colors[key]} onChange={(e) => update("colors",key,e.target.value)} className="h-10 w-12 cursor-pointer rounded border-0 bg-transparent"/>
                  <span className="min-w-0"><span className="block text-sm font-medium text-slate-800">{label}</span><span className="block text-xs uppercase text-slate-400">{config.colors[key]}</span></span>
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5"><h2 className="text-lg font-semibold">Navigation</h2><p className="text-sm text-slate-500">Choose what appears in the main menu and add up to six custom links.</p></div>
            <div className="grid gap-3 md:grid-cols-2">
              <ToggleField label="Show Shop all" checked={config.navigation.showShopAll} onChange={(v) => update("navigation","showShopAll",v)}/>
              <ToggleField label="Show category links" checked={config.navigation.showCategories} onChange={(v) => update("navigation","showCategories",v)}/>
              <ToggleField label="Show Our story" checked={config.navigation.showStory} onChange={(v) => update("navigation","showStory",v)}/>
              <TextField label="Maximum categories in menu (1–10)" type="number" value={String(config.navigation.categoryLimit)} onChange={(v) => update("navigation","categoryLimit",Math.max(1,Math.min(10,Number(v) || 1)))}/>
            </div>
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-slate-800">Custom navigation links</h3><button type="button" onClick={() => addLink("navigation")} disabled={config.navigation.customLinks.length >= 6} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold disabled:opacity-40">Add link +</button></div>
              {config.navigation.customLinks.map((link, index) => (
                <div key={`nav-${index}`} className="grid gap-2 rounded-xl border border-slate-200 p-3 md:grid-cols-[1fr_1.2fr_auto_auto] md:items-end">
                  <TextField label="Label" value={link.label} onChange={(v) => updateLink("navigation",index,"label",v)}/>
                  <TextField label="Destination (internal path or HTTPS URL)" value={link.href} onChange={(v) => updateLink("navigation",index,"href",v)}/>
                  <ToggleField label="Enabled" checked={link.enabled} onChange={(v) => updateLink("navigation",index,"enabled",v)}/>
                  <button type="button" onClick={() => removeLink("navigation",index)} className="rounded-lg border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-700">Remove</button>
                </div>
              ))}
              {config.navigation.customLinks.length === 0 ? <p className="text-xs text-slate-400">No custom navigation links added.</p> : null}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5"><h2 className="text-lg font-semibold">Homepage hero</h2><p className="text-sm text-slate-500">The lead editorial banner shown at the top of your storefront.</p></div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2"><ToggleField label="Show hero section" checked={config.hero.enabled} onChange={(v) => update("hero","enabled",v)}/></div>
              <TextField label="Eyebrow" value={config.hero.eyebrow} onChange={(v) => update("hero","eyebrow",v)}/>
              <TextField label="Main heading" value={config.hero.title} onChange={(v) => update("hero","title",v)}/>
              <TextField label="Highlighted heading" value={config.hero.highlight} onChange={(v) => update("hero","highlight",v)}/>
              <TextField label="Hero image URL" value={config.hero.imageUrl} onChange={(v) => update("hero","imageUrl",v)} placeholder="Public image URL"/>
              <div className="md:col-span-2"><TextAreaField label="Description" value={config.hero.description} onChange={(v) => update("hero","description",v)} rows={3}/></div>
              <TextField label="Primary button label" value={config.hero.ctaLabel} onChange={(v) => update("hero","ctaLabel",v)}/>
              <TextField label="Primary button link" value={config.hero.ctaHref} onChange={(v) => update("hero","ctaHref",v)}/>
              <TextField label="Secondary link label" value={config.hero.secondaryLabel} onChange={(v) => update("hero","secondaryLabel",v)}/>
              <TextField label="Secondary link destination" value={config.hero.secondaryHref} onChange={(v) => update("hero","secondaryHref",v)}/>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5"><h2 className="text-lg font-semibold">Editorial feature</h2><p className="text-sm text-slate-500">The wide image-and-copy section between categories and featured products.</p></div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2"><ToggleField label="Show editorial feature" checked={config.editorial.enabled} onChange={(v) => update("editorial","enabled",v)}/></div>
              <TextField label="Eyebrow" value={config.editorial.eyebrow} onChange={(v) => update("editorial","eyebrow",v)}/>
              <TextField label="Heading" value={config.editorial.title} onChange={(v) => update("editorial","title",v)}/>
              <TextField label="Highlighted heading" value={config.editorial.highlight} onChange={(v) => update("editorial","highlight",v)}/>
              <TextField label="Image URL" value={config.editorial.imageUrl} onChange={(v) => update("editorial","imageUrl",v)}/>
              <div className="md:col-span-2"><TextAreaField label="Description" value={config.editorial.description} onChange={(v) => update("editorial","description",v)}/></div>
              <TextField label="Button label" value={config.editorial.ctaLabel} onChange={(v) => update("editorial","ctaLabel",v)}/>
              <TextField label="Button link" value={config.editorial.ctaHref} onChange={(v) => update("editorial","ctaHref",v)}/>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5"><h2 className="text-lg font-semibold">Brand story</h2><p className="text-sm text-slate-500">Optional closing note on the homepage.</p></div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2"><ToggleField label="Show story section" checked={config.story.enabled} onChange={(v) => update("story","enabled",v)}/></div>
              <TextField label="Eyebrow" value={config.story.eyebrow} onChange={(v) => update("story","eyebrow",v)}/>
              <TextField label="Heading" value={config.story.title} onChange={(v) => update("story","title",v)}/>
              <TextField label="Highlighted heading" value={config.story.highlight} onChange={(v) => update("story","highlight",v)}/>
              <div className="md:col-span-2"><TextAreaField label="Description" value={config.story.description} onChange={(v) => update("story","description",v)}/></div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5"><h2 className="text-lg font-semibold">Footer & contact</h2><p className="text-sm text-slate-500">Manage footer copy, contact information and visible links.</p></div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2"><TextAreaField label="Footer description" value={config.footer.description} onChange={(v) => update("footer","description",v)} rows={2}/></div>
              <TextField label="Contact email" value={config.footer.email} onChange={(v) => update("footer","email",v)} placeholder="hello@yourstore.com"/>
              <TextField label="Contact phone" value={config.footer.phone} onChange={(v) => update("footer","phone",v)} placeholder="+91 …"/>
              <ToggleField label="Show Shop all link" checked={config.footer.showShopAll} onChange={(v) => update("footer","showShopAll",v)}/>
              <ToggleField label="Show Cart link" checked={config.footer.showCart} onChange={(v) => update("footer","showCart",v)}/>
              <div className="md:col-span-2"><ToggleField label="Show Our story link" checked={config.footer.showStory} onChange={(v) => update("footer","showStory",v)}/></div>
            </div>
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-slate-800">Additional footer links</h3><button type="button" onClick={() => addLink("footer")} disabled={config.footer.customLinks.length >= 8} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold disabled:opacity-40">Add link +</button></div>
              {config.footer.customLinks.map((link, index) => (
                <div key={`footer-${index}`} className="grid gap-2 rounded-xl border border-slate-200 p-3 md:grid-cols-[1fr_1.2fr_auto_auto] md:items-end">
                  <TextField label="Label" value={link.label} onChange={(v) => updateLink("footer",index,"label",v)}/>
                  <TextField label="Destination (internal path or HTTPS URL)" value={link.href} onChange={(v) => updateLink("footer",index,"href",v)}/>
                  <ToggleField label="Enabled" checked={link.enabled} onChange={(v) => updateLink("footer",index,"enabled",v)}/>
                  <button type="button" onClick={() => removeLink("footer",index)} className="rounded-lg border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-700">Remove</button>
                </div>
              ))}
              {config.footer.customLinks.length === 0 ? <p className="text-xs text-slate-400">No additional footer links added.</p> : null}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5"><h2 className="text-lg font-semibold">Homepage sections & SEO</h2><p className="text-sm text-slate-500">Visibility settings and search presentation.</p></div>
            <div className="mb-5 rounded-xl border border-slate-200 p-4">
              <div className="mb-3"><h3 className="text-sm font-semibold text-slate-800">Homepage section order</h3><p className="text-xs text-slate-500">The hero stays first. Reorder the sections below it.</p></div>
              <div className="space-y-2">
                {config.sectionOrder.map((section, index) => {
                  const labels: Record<StorefrontConfig["sectionOrder"][number], string> = {
                    categories: "Category rail",
                    editorial: "Editorial feature",
                    featuredProducts: "Featured products",
                    story: "Brand story",
                  };
                  return (
                    <div key={section} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                      <span className="w-6 text-xs font-semibold text-slate-400">{index + 1}</span>
                      <span className="flex-1 text-sm font-medium text-slate-700">{labels[section]}</span>
                      <button type="button" disabled={index === 0} onClick={() => moveSection(section,-1)} aria-label={`Move ${labels[section]} up`} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs disabled:opacity-30">↑</button>
                      <button type="button" disabled={index === config.sectionOrder.length - 1} onClick={() => moveSection(section,1)} aria-label={`Move ${labels[section]} down`} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs disabled:opacity-30">↓</button>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <ToggleField label="Show category rail" checked={config.visibility.categories} onChange={(v) => update("visibility","categories",v)}/>
              <ToggleField label="Show featured products" checked={config.visibility.featuredProducts} onChange={(v) => update("visibility","featuredProducts",v)}/>
              <ToggleField label="Show editorial feature" checked={config.visibility.editorial} onChange={(v) => update("visibility","editorial",v)}/>
              <ToggleField label="Show brand story" checked={config.visibility.story} onChange={(v) => update("visibility","story",v)}/>
              <div className="md:col-span-2"><TextField label="SEO page title" value={config.seo.title} onChange={(v) => update("seo","title",v)}/></div>
              <div className="md:col-span-2"><TextAreaField label="SEO description" value={config.seo.description} onChange={(v) => update("seo","description",v)} rows={2}/></div>
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Live theme snapshot</p>
            <div className="mt-3 overflow-hidden rounded-xl border" style={{background:config.colors.background,color:config.colors.ink,borderColor:config.colors.line}}>
              <div className="px-3 py-2 text-center text-[9px]" style={{background:config.colors.olive,color:"#fff"}}>{config.brand.announcementEnabled ? config.brand.announcementText : "Announcement hidden"}</div>
              <div className="flex items-center justify-between px-3 py-3"><strong className="text-sm" style={{color:config.colors.olive}}>{config.brand.name || "Your Store"}</strong><span className="text-[9px]">{config.brand.tagline}</span></div>
              <div className="p-4" style={{background:config.colors.paper}}>
                <span className="text-[8px] uppercase tracking-widest">{config.hero.eyebrow}</span>
                <h3 className="mt-2 text-2xl leading-none" style={{color:config.colors.olive}}>{config.hero.title}<br/><em style={{color:config.colors.clay}}>{config.hero.highlight}</em></h3>
                <p className="mt-2 text-[10px] leading-relaxed" style={{color:config.colors.muted}}>{config.hero.description}</p>
                <div className="mt-3 inline-block rounded-lg px-3 py-2 text-[9px]" style={{background:config.colors.olive,color:"#fff"}}>{config.hero.ctaLabel}</div>
              </div>
              {config.hero.imageUrl ? <img src={config.hero.imageUrl} alt="" className="h-36 w-full object-cover"/> : <div className="grid h-24 place-items-center text-xs" style={{background:config.colors.soft,color:config.colors.clay}}>Hero image preview</div>}
              <div className="grid grid-cols-5">
                {[config.colors.olive,config.colors.teal,config.colors.clay,config.colors.gold,config.colors.soft].map((color,index)=><span key={index} style={{background:color}} className="h-5"/>)}
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">This is a configuration snapshot, not a full responsive storefront preview. Open the live store in another tab after publishing.</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
            <strong className="block text-sm">Draft vs published</strong>
            Saving keeps your current live storefront unchanged. Publishing copies the saved draft to the public configuration. Product and category data continue to come from the catalogue.
          </div>
        </aside>
      </div>
    </div>
  );
}

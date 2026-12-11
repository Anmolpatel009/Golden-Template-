export type StorefrontHomeSection = "categories" | "editorial" | "featuredProducts" | "story";

export type StorefrontLink = {
  label: string;
  href: string;
  enabled: boolean;
};

export type StorefrontConfig = {
  brand: {
    name: string;
    tagline: string;
    logoUrl: string;
    announcementEnabled: boolean;
    announcementText: string;
  };
  colors: {
    background: string;
    paper: string;
    ink: string;
    muted: string;
    olive: string;
    teal: string;
    clay: string;
    gold: string;
    soft: string;
    pale: string;
    line: string;
  };
  navigation: {
    showShopAll: boolean;
    showCategories: boolean;
    categoryLimit: number;
    showStory: boolean;
    customLinks: StorefrontLink[];
  };
  hero: {
    eyebrow: string;
    title: string;
    highlight: string;
    description: string;
    imageUrl: string;
    ctaLabel: string;
    ctaHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    enabled: boolean;
  };
  editorial: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    highlight: string;
    description: string;
    imageUrl: string;
    ctaLabel: string;
    ctaHref: string;
  };
  story: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    highlight: string;
    description: string;
  };
  footer: {
    description: string;
    email: string;
    phone: string;
    showShopAll: boolean;
    showCart: boolean;
    showStory: boolean;
    customLinks: StorefrontLink[];
  };
  sectionOrder: StorefrontHomeSection[];
  visibility: {
    categories: boolean;
    featuredProducts: boolean;
    editorial: boolean;
    story: boolean;
  };
  seo: {
    title: string;
    description: string;
  };
};

export const DEFAULT_STOREFRONT_CONFIG: StorefrontConfig = {
  brand: {
    name: "Your Store",
    tagline: "APPAREL · CLOTHING",
    logoUrl: "",
    announcementEnabled: true,
    announcementText: "A considered collection · Discover the latest arrivals",
  },
  colors: {
    background: "#f9f7f2",
    paper: "#fffdf8",
    ink: "#3d3d3d",
    muted: "#77776d",
    olive: "#4a5d23",
    teal: "#277b80",
    clay: "#8b5a2b",
    gold: "#be8e46",
    soft: "#e8e1ce",
    pale: "#eef5f0",
    line: "#d2b48c",
  },
  navigation: {
    showShopAll: true,
    showCategories: true,
    categoryLimit: 4,
    showStory: true,
    customLinks: [],
  },
  hero: {
    eyebrow: "THE NEW SEASON · THE EVERYDAY EDIT",
    title: "Thoughtful pieces.",
    highlight: "Everyday ease.",
    description: "A considered collection designed to move with you, from everyday moments to everything worth remembering.",
    imageUrl: "",
    ctaLabel: "Explore the collection",
    ctaHref: "/shop",
    secondaryLabel: "Our point of view",
    secondaryHref: "/#gt-story",
    enabled: true,
  },
  editorial: {
    enabled: true,
    eyebrow: "A MORE THOUGHTFUL WARDROBE",
    title: "Made for the moments",
    highlight: "that make a day.",
    description: "Easy silhouettes, thoughtful details and pieces that find their way into your everyday.",
    imageUrl: "",
    ctaLabel: "Discover the edit",
    ctaHref: "/shop",
  },
  story: {
    enabled: true,
    eyebrow: "A NOTE ON THE DETAILS",
    title: "Less, but with",
    highlight: "a little more meaning.",
    description: "A simple space for your brand's point of view: how pieces are made, what matters, and the details worth noticing.",
  },
  footer: {
    description: "A considered wardrobe, thoughtfully presented.",
    email: "",
    phone: "",
    showShopAll: true,
    showCart: true,
    showStory: true,
    customLinks: [],
  },
  sectionOrder: ["categories", "editorial", "featuredProducts", "story"],
  visibility: {
    categories: true,
    featuredProducts: true,
    editorial: true,
    story: true,
  },
  seo: {
    title: "Your Store | Apparel",
    description: "A considered apparel collection.",
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function stringValue(value: unknown, fallback: string, maxLength: number): string {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, maxLength);
}

function booleanValue(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function colorValue(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value) ? value : fallback;
}

function safeHref(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const candidate = value.trim();
  if (!candidate || candidate.length > 500 || /[\u0000-\u001f\\]/.test(candidate)) return fallback;
  if (candidate.startsWith("/") && !candidate.startsWith("//")) return candidate;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "https:" ? parsed.toString() : fallback;
  } catch {
    return fallback;
  }
}

function safeImageUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const candidate = value.trim();
  if (!candidate || candidate.length > 1000 || /[\u0000-\u001f\\]/.test(candidate)) return "";
  if (candidate.startsWith("/") && !candidate.startsWith("//")) return candidate;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "https:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

function recordValue(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {};
}

function normalizeLinks(value: unknown, max: number): StorefrontLink[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, max).flatMap((item) => {
    if (!isRecord(item)) return [];
    const label = stringValue(item.label, "", 45);
    const href = safeHref(item.href, "");
    if (!label || !href) return [];
    return [{ label, href, enabled: booleanValue(item.enabled, true) }];
  });
}

export function normalizeStorefrontConfig(value: unknown): StorefrontConfig {
  const root = recordValue(value);
  const d = DEFAULT_STOREFRONT_CONFIG;
  const brand = recordValue(root.brand);
  const colors = recordValue(root.colors);
  const navigation = recordValue(root.navigation);
  const hero = recordValue(root.hero);
  const editorial = recordValue(root.editorial);
  const story = recordValue(root.story);
  const footer = recordValue(root.footer);
  const visibility = recordValue(root.visibility);
  const seo = recordValue(root.seo);
  const allowedSections: StorefrontHomeSection[] = ["categories", "editorial", "featuredProducts", "story"];
  const requestedOrder = Array.isArray(root.sectionOrder) ? root.sectionOrder : [];
  const sectionOrder = requestedOrder.filter((item, index): item is StorefrontHomeSection =>
    typeof item === "string" && allowedSections.includes(item as StorefrontHomeSection) && requestedOrder.indexOf(item) === index,
  );
  for (const section of d.sectionOrder) {
    if (!sectionOrder.includes(section)) sectionOrder.push(section);
  }

  return {
    brand: {
      name: stringValue(brand.name, d.brand.name, 80) || d.brand.name,
      tagline: stringValue(brand.tagline, d.brand.tagline, 100),
      logoUrl: safeImageUrl(brand.logoUrl),
      announcementEnabled: booleanValue(brand.announcementEnabled, d.brand.announcementEnabled),
      announcementText: stringValue(brand.announcementText, d.brand.announcementText, 180),
    },
    colors: {
      background: colorValue(colors.background, d.colors.background),
      paper: colorValue(colors.paper, d.colors.paper),
      ink: colorValue(colors.ink, d.colors.ink),
      muted: colorValue(colors.muted, d.colors.muted),
      olive: colorValue(colors.olive, d.colors.olive),
      teal: colorValue(colors.teal, d.colors.teal),
      clay: colorValue(colors.clay, d.colors.clay),
      gold: colorValue(colors.gold, d.colors.gold),
      soft: colorValue(colors.soft, d.colors.soft),
      pale: colorValue(colors.pale, d.colors.pale),
      line: colorValue(colors.line, d.colors.line),
    },
    navigation: {
      showShopAll: booleanValue(navigation.showShopAll, d.navigation.showShopAll),
      showCategories: booleanValue(navigation.showCategories, d.navigation.showCategories),
      categoryLimit: Math.max(1, Math.min(10, Number.isInteger(navigation.categoryLimit) ? Number(navigation.categoryLimit) : d.navigation.categoryLimit)),
      showStory: booleanValue(navigation.showStory, d.navigation.showStory),
      customLinks: normalizeLinks(navigation.customLinks, 6),
    },
    hero: {
      eyebrow: stringValue(hero.eyebrow, d.hero.eyebrow, 100),
      title: stringValue(hero.title, d.hero.title, 90),
      highlight: stringValue(hero.highlight, d.hero.highlight, 90),
      description: stringValue(hero.description, d.hero.description, 500),
      imageUrl: safeImageUrl(hero.imageUrl),
      ctaLabel: stringValue(hero.ctaLabel, d.hero.ctaLabel, 45),
      ctaHref: safeHref(hero.ctaHref, d.hero.ctaHref),
      secondaryLabel: stringValue(hero.secondaryLabel, d.hero.secondaryLabel, 45),
      secondaryHref: safeHref(hero.secondaryHref, d.hero.secondaryHref),
      enabled: booleanValue(hero.enabled, d.hero.enabled),
    },
    editorial: {
      enabled: booleanValue(editorial.enabled, d.editorial.enabled),
      eyebrow: stringValue(editorial.eyebrow, d.editorial.eyebrow, 100),
      title: stringValue(editorial.title, d.editorial.title, 90),
      highlight: stringValue(editorial.highlight, d.editorial.highlight, 90),
      description: stringValue(editorial.description, d.editorial.description, 500),
      imageUrl: safeImageUrl(editorial.imageUrl),
      ctaLabel: stringValue(editorial.ctaLabel, d.editorial.ctaLabel, 45),
      ctaHref: safeHref(editorial.ctaHref, d.editorial.ctaHref),
    },
    story: {
      enabled: booleanValue(story.enabled, d.story.enabled),
      eyebrow: stringValue(story.eyebrow, d.story.eyebrow, 100),
      title: stringValue(story.title, d.story.title, 90),
      highlight: stringValue(story.highlight, d.story.highlight, 90),
      description: stringValue(story.description, d.story.description, 700),
    },
    footer: {
      description: stringValue(footer.description, d.footer.description, 500),
      email: stringValue(footer.email, d.footer.email, 150),
      phone: stringValue(footer.phone, d.footer.phone, 40),
      showShopAll: booleanValue(footer.showShopAll, d.footer.showShopAll),
      showCart: booleanValue(footer.showCart, d.footer.showCart),
      showStory: booleanValue(footer.showStory, d.footer.showStory),
      customLinks: normalizeLinks(footer.customLinks, 8),
    },
    sectionOrder,
    visibility: {
      categories: booleanValue(visibility.categories, d.visibility.categories),
      featuredProducts: booleanValue(visibility.featuredProducts, d.visibility.featuredProducts),
      editorial: booleanValue(visibility.editorial, d.visibility.editorial),
      story: booleanValue(visibility.story, d.visibility.story),
    },
    seo: {
      title: stringValue(seo.title, d.seo.title, 120),
      description: stringValue(seo.description, d.seo.description, 300),
    },
  };
}

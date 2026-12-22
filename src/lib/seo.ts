import type { Metadata } from "next";

export const SITE_URL = "https://rdme.ir";
export const SITE_NAME = "Readme.fa";

/** The share picture (public/og.png, made by scripts/make-og-image.mjs). */
const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "Readme.fa: کتاب‌های مهندسی نرم‌افزار به فارسی" };

/**
 * Title, description, canonical URL and link-preview tags for one page.
 * Next merges metadata shallowly, so a page that set only `openGraph.title` would lose the
 * layout's image; every page builds its whole preview here instead.
 */
export function pageMeta({ title, description, path }: { title?: string; description?: string; path: string }): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "fa_IR",
      url: path,
      title: title ? `${title} · ${SITE_NAME}` : undefined,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
  };
}

/* ---------- structured data (JSON-LD) ----------
 * Pages here are Persian explanations *about* a book, so they are LearningResources whose `about` is the Book.
 * Nothing claims the site publishes, sells or translates the book; only fields present in book.json are used. */
type BookLike = { title: string; subtitle?: string; author: string; year?: number };

const authors = (s: string) => s.split(/\s*(?:&|,|\band\b)\s*/).filter(Boolean).map((name) => ({ "@type": "Person", name }));

export function bookThing(b: BookLike) {
  return {
    "@type": "Book",
    name: b.subtitle ? `${b.title}: ${b.subtitle}` : b.title,
    author: authors(b.author),
    ...(b.year ? { datePublished: String(b.year) } : {}),
    inLanguage: "en",
  };
}

export function learningResource(o: { name: string; description?: string; path: string; book: BookLike; level?: string; minutes?: number; partOf?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: o.name,
    ...(o.description ? { description: o.description } : {}),
    url: `${SITE_URL}${o.path}`,
    inLanguage: "fa",
    learningResourceType: "explanation",
    ...(o.level ? { educationalLevel: o.level } : {}),
    ...(o.minutes ? { timeRequired: `PT${o.minutes}M` } : {}),
    ...(o.partOf ? { isPartOf: { "@type": "LearningResource", url: `${SITE_URL}${o.partOf}` } } : {}),
    about: bookThing(o.book),
  };
}

export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: "fa",
};

/** `<` is escaped so text from content can never close the script tag. */
export const ldJson = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

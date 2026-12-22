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

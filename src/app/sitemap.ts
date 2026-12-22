import type { MetadataRoute } from "next";
import { getBooks, hasContent } from "@/lib/books";
import { SITE_URL } from "@/lib/seo";

// Prerendered at build time into out/sitemap.xml (the site is a static export).
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/paths", "/lab", "/about", "/map", "/glossary"];
  for (const book of getBooks()) {
    pages.push(`/books/${book.slug}`);
    for (const c of book.chapters) if (hasContent(book.slug, c.file)) pages.push(`/books/${book.slug}/${c.file}`);
  }
  return pages.map((p) => ({ url: `${SITE_URL}${p}` }));
}

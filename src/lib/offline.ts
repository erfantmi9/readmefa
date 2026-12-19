/**
 * Cache names shared by the service worker (public/sw.js) and the page (saving a book for offline).
 * Keep them in step with the constants at the top of public/sw.js.
 */
export const PAGES_CACHE = "readme-pages-v1"; // HTML pages and their RSC payloads (*.txt), keyed by path without query
export const ASSETS_CACHE = "readme-assets-v1"; // hashed /_next/static files, fonts, covers, icons
export const DATA_CACHE = "readme-data-v1"; // search index, glossary, review cards

/** The URLs a book needs offline: its page and every written chapter, each as HTML and as an RSC payload. */
export function bookUrls(slug: string, files: string[]) {
  const pages = [`/books/${slug}`, ...files.map((f) => `/books/${slug}/${f}`)];
  return { pages, payloads: pages.map((p) => `${p}.txt`) };
}

/**
 * Static files a page, script or stylesheet refers to, as absolute /_next/static paths:
 * - "/_next/static/…" in HTML and RSC payloads (scripts, styles, preloaded fonts);
 * - "static/chunks/…" inside scripts (chunks loaded on demand, e.g. next/dynamic demos and charts);
 * - "../media/…" inside stylesheets (fonts).
 */
export function staticAssetsOf(text: string) {
  // a real file name with an extension; this skips "/_next/static/immutable" and template strings like `media/${x}`
  const file = String.raw`(?:[\w.~-]+/)*[\w.~-]+\.(?:js|css|woff2?|ttf|otf|png|jpe?g|webp|avif|svg|gif|ico|wasm)`;
  const out = new Set<string>();
  for (const m of text.matchAll(new RegExp(String.raw`/_next/static/${file}`, "g"))) out.add(m[0]);
  for (const m of text.matchAll(new RegExp(String.raw`(?<![\w/])static/(?:chunks|media)/${file}`, "g"))) out.add(`/_next/${m[0]}`);
  for (const m of text.matchAll(new RegExp(String.raw`url\(\s*["']?\.\./media/(${file})`, "g"))) out.add(`/_next/static/media/${m[1]}`);
  return [...out];
}

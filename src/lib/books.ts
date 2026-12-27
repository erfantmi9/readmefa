import "server-only";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

export type Chapter = {
  n: number;
  file: string;
  title: string;
  titleFa: string;
  summary: string;
  minutes?: number;
};

export type Book = {
  slug: string;
  title: string;
  subtitle?: string;
  titleFa: string;
  author: string;
  authorFa?: string;
  year?: number;
  edition?: string;
  color: string;
  icon?: string;
  tagline: string;
  /** Why the book sits where it does in the suggested reading order (shown on the homepage shelf). */
  shelfNote?: string;
  description?: string;
  level?: string;
  /** Public path of the real cover image; filled in automatically from public/covers/<slug>.(webp|jpg|jpeg|png). */
  cover?: string;
  parts?: { titleFa: string; chapters: number[] }[];
  chapters: Chapter[];
};

const ROOT = join(process.cwd(), "content", "books");

const ORDER = ["grokking", "fse", "aposd", "fsa-arch", "microservices", "hard-parts", "vibe-coding", "ai-engineering", "ddia"];

export function getBooks(): Book[] {
  return readdirSync(ROOT)
    .filter((d) => existsSync(join(ROOT, d, "book.json")))
    .map((d) => getBook(d)!)
    .sort((a, b) => {
      const ia = ORDER.indexOf(a.slug), ib = ORDER.indexOf(b.slug);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
}

export function getBook(slug: string): Book | null {
  const p = join(ROOT, slug, "book.json");
  if (!existsSync(p)) return null;
  const book = JSON.parse(readFileSync(p, "utf8")) as Book;
  if (!book.cover) {
    const ext = ["webp", "jpg", "jpeg", "png"].find((e) => existsSync(join(process.cwd(), "public", "covers", `${slug}.${e}`)));
    if (ext) book.cover = `/covers/${slug}.${ext}`;
  }
  return book;
}

export function hasContent(slug: string, file: string) {
  return existsSync(join(ROOT, slug, `${file}.mdx`));
}

export function totalMinutes(book: Book) {
  return book.chapters.reduce((s, c) => s + (c.minutes ?? 10), 0);
}

/** Light, serializable view of the library for client components (search, continue reading). */
export type IndexBook = {
  slug: string;
  titleFa: string;
  title: string;
  author: string;
  authorFa?: string;
  color: string;
  chapters: { n: number; file: string; titleFa: string; title: string; summary: string; minutes: number; ready: boolean }[];
};

export function getIndex(): IndexBook[] {
  return getBooks().map((b) => ({
    slug: b.slug,
    titleFa: b.titleFa,
    title: b.title,
    author: b.author,
    authorFa: b.authorFa,
    color: b.color,
    chapters: b.chapters.map((c) => ({
      n: c.n,
      file: c.file,
      titleFa: c.titleFa,
      title: c.title,
      summary: c.summary,
      minutes: c.minutes ?? 10,
      ready: hasContent(b.slug, c.file),
    })),
  }));
}

export { fa } from "./fa";

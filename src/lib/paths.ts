import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getBook, hasContent } from "./books";

type RawPath = {
  slug: string;
  titleFa: string;
  for: string;
  goal: string;
  requires?: string;
  steps: { book: string; chapters: number[]; why: string; optional?: boolean }[];
};

export type PathChapter = { slug: string; file: string; n: number; titleFa: string; minutes: number };
export type ReadingPath = Omit<RawPath, "steps"> & {
  requiresTitle?: string;
  minutes: number;
  steps: { book: string; bookTitle: string; color: string; why: string; optional: boolean; chapters: PathChapter[] }[];
};

/**
 * Reading paths from content/paths.json, resolved against the books.
 * A path may only point at written chapters: anything else fails the build instead of linking to nothing.
 */
export function getPaths(): ReadingPath[] {
  const raw = JSON.parse(readFileSync(join(process.cwd(), "content", "paths.json"), "utf8")) as RawPath[];
  const titles = new Map(raw.map((p) => [p.slug, p.titleFa]));
  return raw.map((p) => {
    if (p.requires && !titles.has(p.requires)) throw new Error(`paths.json: ${p.slug} requires unknown path ${p.requires}`);
    const steps = p.steps.map((s) => {
      const book = getBook(s.book);
      if (!book) throw new Error(`paths.json: ${p.slug} uses unknown book ${s.book}`);
      const chapters = s.chapters.map((n) => {
        const c = book.chapters.find((x) => x.n === n);
        if (!c || !hasContent(book.slug, c.file)) throw new Error(`paths.json: ${p.slug} → ${s.book} chapter ${n} is not written`);
        return { slug: book.slug, file: c.file, n, titleFa: c.titleFa, minutes: c.minutes ?? 10 };
      });
      return { book: book.slug, bookTitle: book.titleFa, color: book.color, why: s.why, optional: !!s.optional, chapters };
    });
    const minutes = steps.filter((s) => !s.optional).flatMap((s) => s.chapters).reduce((t, c) => t + c.minutes, 0);
    return { ...p, requiresTitle: p.requires ? titles.get(p.requires) : undefined, minutes, steps };
  });
}

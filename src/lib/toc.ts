import "server-only";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import GithubSlugger from "github-slugger";

export type TocItem = { depth: 2 | 3; text: string; id: string };

/** Headings of an MDX file, with the same ids rehype-slug generates. */
export function getToc(slug: string, file: string): TocItem[] {
  const p = join(process.cwd(), "content", "books", slug, `${file}.mdx`);
  if (!existsSync(p)) return [];
  const src = readFileSync(p, "utf8");
  const slugger = new GithubSlugger();
  const out: TocItem[] = [];
  let inFence = false;
  for (const line of src.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const m = /^(##|###)\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = m[2]
      .replace(/<Term[^>]*>(.*?)<\/Term>/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    out.push({ depth: m[1].length as 2 | 3, text, id: slugger.slug(text) });
  }
  return out;
}

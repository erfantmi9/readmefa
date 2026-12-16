import "server-only";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import * as runtime from "react/jsx-runtime";
import { isValidElement, type ReactNode } from "react";
import { getBooks } from "./books";
import { getToc } from "./toc";

/** One searchable section: a chapter split at its ## / ### headings. `id` is the heading anchor ("" = chapter intro). */
export type SearchSection = { s: string; f: string; id: string; h: string; t: string };

// props that never hold reader-facing text
const SKIP_PROPS = new Set(["chart", "color", "className", "key", "href", "src", "algorithm", "fn", "unit", "xKey", "dataKey", "id", "type", "max", "answer", "value", "variant"]);
// code blocks are code, not prose
const SKIP_TAGS = new Set(["pre"]); // inline `code` stays: it holds searchable terms like ALTER or LoRA
// block elements get a space around them; inline text is joined as written, so "**word**." stays "word."
const BLOCK = new Set(["p", "li", "td", "th", "tr", "div", "blockquote", "ul", "ol", "table", "h4", "br"]);

function textOfProps(props: Record<string, unknown>, out: string[]) {
  const walk = (v: unknown) => {
    if (typeof v === "string") out.push(" ", v, " ");
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object" && !isValidElement(v)) for (const [k, x] of Object.entries(v)) if (!SKIP_PROPS.has(k)) walk(x);
  };
  for (const [k, v] of Object.entries(props)) if (k !== "children" && !SKIP_PROPS.has(k)) walk(v);
}

async function sectionsOf(slug: string, file: string): Promise<SearchSection[]> {
  const path = join(process.cwd(), "content", "books", slug, `${file}.mdx`);
  const src = readFileSync(path, "utf8");
  const { default: Content } = await evaluate(src, { ...runtime, remarkPlugins: [remarkGfm], baseUrl: import.meta.url });
  // every component becomes a pass-through (MDX spreads this object, so keys must be real)
  const pass = (p: { children?: ReactNode }) => p.children ?? null;
  const components = Object.fromEntries([...src.matchAll(/<([A-Z]\w*)/g)].map((m) => [m[1], pass]));
  const tree = (Content as (p: object) => unknown)({ components });

  // headings appear in the same order as getToc() lists them, which also gives the rehype-slug ids
  const toc = getToc(slug, file);
  let k = 0;
  const sections: SearchSection[] = [{ s: slug, f: file, id: "", h: "", t: "" }];
  let buf: string[] = [];
  const flush = () => {
    const cur = sections[sections.length - 1];
    cur.t = (cur.t + " " + buf.join("")).replace(/\s+/g, " ").trim();
    buf = [];
  };
  const plain = (n: unknown): string =>
    typeof n === "string" || typeof n === "number" ? String(n) : Array.isArray(n) ? n.map(plain).join("") : isValidElement(n) ? plain((n.props as { children?: unknown }).children) : "";

  const walk = (n: unknown) => {
    if (typeof n === "string" || typeof n === "number") return void buf.push(String(n));
    if (Array.isArray(n)) return n.forEach(walk);
    if (!isValidElement(n)) return;
    const props = n.props as Record<string, unknown> & { children?: unknown };
    if (typeof n.type === "string") {
      if (SKIP_TAGS.has(n.type)) return;
      if (BLOCK.has(n.type)) {
        buf.push(" ");
        walk(props.children);
        buf.push(" ");
        return;
      }
      if (n.type === "h2" || n.type === "h3") {
        flush();
        const h = plain(props.children).trim();
        const t = toc[k++];
        sections.push({ s: slug, f: file, id: t?.id ?? "", h: t?.text ?? h, t: "" });
        return;
      }
    } else {
      textOfProps(props, buf);
    }
    walk(props.children);
    if (typeof n.type !== "string") buf.push(" "); // components are blocks too
  };
  walk(tree);
  flush();
  return sections.filter((x) => x.t || x.h);
}

/** Text of every written chapter and overview, split by section. */
export async function getSearchSections(): Promise<SearchSection[]> {
  const out: SearchSection[] = [];
  for (const b of getBooks()) {
    for (const file of ["overview", ...b.chapters.map((c) => c.file)]) {
      if (!existsSync(join(process.cwd(), "content", "books", b.slug, `${file}.mdx`))) continue;
      out.push(...(await sectionsOf(b.slug, file)));
    }
  }
  return out;
}

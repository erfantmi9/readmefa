import "server-only";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import * as runtime from "react/jsx-runtime";
import { isValidElement, type ReactNode } from "react";
import { getBooks } from "./books";
import { getToc } from "./toc";

/** One place a term is introduced: chapter, nearest heading anchor, the Persian wording used there, and its sentence. */
export type TermUse = { s: string; f: string; id: string; fa: string; ctx: string };
/** A glossary entry: one English term with every Persian equivalent used for it across the books. */
export type GlossaryTerm = { en: string; fa: { text: string; n: number }[]; uses: TermUse[] };

function TermMarker() {
  return null;
}

/** Grouping keys: "(RAG)"-style trailing abbreviations, ZWNJ vs space and letter case are not real differences. */
const stripAbbr = (s: string) => s.replace(/\s*\([A-Za-z][^)]*\)\s*$/, "").trim();
const enKey = (s: string) => stripAbbr(s).toLowerCase().replace(/\s+/g, " ");
const faKey = (s: string) => stripAbbr(s).replace(/\u200c/g, " ").replace(/\s+/g, " ").toLowerCase();

const BLOCK = new Set(["p", "li", "td", "th", "blockquote", "h2", "h3", "h4"]);

const plain = (n: unknown): string =>
  typeof n === "string" || typeof n === "number"
    ? String(n)
    : Array.isArray(n)
      ? n.map(plain).join("")
      : isValidElement(n)
        ? (n.type === TermMarker ? `${plain((n.props as { children?: unknown }).children)} (${(n.props as { en?: string }).en})` : plain((n.props as { children?: unknown }).children))
        : "";

/** The sentence of `text` that contains `needle` (falls back to a window around it), trimmed for display. */
function sentenceOf(text: string, needle: string) {
  const t = text.replace(/\s+/g, " ").trim();
  const at = t.indexOf(needle);
  if (at < 0) return t.slice(0, 220);
  const before = t.slice(0, at);
  const startCut = Math.max(before.lastIndexOf(". "), before.lastIndexOf("؟ "), before.lastIndexOf("! "), before.lastIndexOf(": "));
  const after = t.slice(at + needle.length);
  const m = /[.؟!](\s|$)/.exec(after);
  let s = t.slice(startCut >= 0 ? startCut + 2 : 0, m ? at + needle.length + m.index + 1 : t.length).trim();
  if (s.length > 260) {
    const i = s.indexOf(needle);
    const a = Math.max(0, i - 110);
    s = (a > 0 ? "… " : "") + s.slice(a, a + 240).trim() + " …";
  }
  return s;
}

async function usesOf(slug: string, file: string): Promise<(TermUse & { en: string })[]> {
  const path = join(process.cwd(), "content", "books", slug, `${file}.mdx`);
  const src = readFileSync(path, "utf8");
  const { default: Content } = await evaluate(src, { ...runtime, remarkPlugins: [remarkGfm], baseUrl: import.meta.url });
  const pass = (p: { children?: ReactNode }) => p.children ?? null;
  const components: Record<string, unknown> = Object.fromEntries([...src.matchAll(/<([A-Z]\w*)/g)].map((m) => [m[1], pass]));
  components.Term = TermMarker;
  const tree = (Content as (p: object) => unknown)({ components });

  const toc = getToc(slug, file);
  let k = 0;
  let section = "";
  const out: (TermUse & { en: string })[] = [];

  const walk = (n: unknown, ctx: unknown) => {
    if (Array.isArray(n)) return n.forEach((x) => walk(x, ctx));
    if (!isValidElement(n)) return;
    const props = n.props as { children?: unknown; en?: string };
    if (n.type === "pre") return;
    if (n.type === "h2" || n.type === "h3") section = toc[k++]?.id ?? section;
    if (n.type === TermMarker) {
      const fa = plain(props.children).trim();
      if (props.en && fa) out.push({ en: props.en.trim(), s: slug, f: file, id: section, fa, ctx: sentenceOf(plain(ctx), fa) });
      return;
    }
    // the text around a term is its nearest block: a paragraph, list item, cell, heading, or a component's body
    const next = (typeof n.type === "string" && BLOCK.has(n.type)) || typeof n.type !== "string" ? n : ctx;
    walk(props.children, next);
  };
  walk(tree, tree);
  return out;
}

/** Every <Term> in the written content, grouped by English term (case-insensitive), sorted A→Z. */
export async function getGlossary(): Promise<GlossaryTerm[]> {
  const byKey = new Map<string, { names: Map<string, number>; fa: Map<string, Map<string, number>>; uses: TermUse[] }>();
  for (const b of getBooks()) {
    for (const file of ["overview", ...b.chapters.map((c) => c.file)]) {
      if (!existsSync(join(process.cwd(), "content", "books", b.slug, `${file}.mdx`))) continue;
      for (const u of await usesOf(b.slug, file)) {
        const key = enKey(u.en);
        const e = byKey.get(key) ?? { names: new Map<string, number>(), fa: new Map<string, Map<string, number>>(), uses: [] as TermUse[] };
        e.names.set(u.en, (e.names.get(u.en) ?? 0) + 1);
        const forms = e.fa.get(faKey(u.fa)) ?? new Map<string, number>();
        forms.set(u.fa, (forms.get(u.fa) ?? 0) + 1);
        e.fa.set(faKey(u.fa), forms);
        e.uses.push({ s: u.s, f: u.f, id: u.id, fa: u.fa, ctx: u.ctx });
        byKey.set(key, e);
      }
    }
  }
  const top = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1])[0][0];
  return [...byKey.values()]
    .map((e) => ({
      en: top(e.names),
      // one entry per real wording, shown in its most common spelling
      fa: [...e.fa.values()]
        .map((forms) => ({ text: top(forms), n: [...forms.values()].reduce((a, b) => a + b, 0) }))
        .sort((a, b) => b.n - a.n),
      uses: e.uses,
    }))
    .sort((a, b) => a.en.localeCompare(b.en, "en", { sensitivity: "base" }));
}

import "server-only";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import * as runtime from "react/jsx-runtime";
import { isValidElement, type ReactNode } from "react";
import { getBooks } from "./books";
import { cardId, type ReviewCard } from "./srs";

/** Marker component: evaluate() puts <Flashcards> elements with this type into the tree, so we can find them without rendering. */
function FlashcardsMarker(props: { cards?: { front: string; back: string }[] }) {
  return props as unknown as ReactNode;
}

function collect(node: unknown, out: { front: string; back: string }[]) {
  if (Array.isArray(node)) return node.forEach((n) => collect(n, out));
  if (!isValidElement(node)) return;
  const props = node.props as { cards?: { front: string; back: string }[]; children?: unknown };
  if (node.type === FlashcardsMarker) {
    for (const c of props.cards ?? []) if (c?.front && c?.back) out.push({ front: String(c.front), back: String(c.back) });
    return;
  }
  collect(props.children, out);
}

async function cardsOf(path: string) {
  const src = readFileSync(path, "utf8");
  const { default: Content } = await evaluate(src, { ...runtime, remarkPlugins: [remarkGfm], baseUrl: import.meta.url });
  // MDX spreads the components object, so every component the file uses must be a real key (a Proxy is not enough).
  // All of them become pass-throughs, so a <Flashcards> nested inside another component is still reached.
  const pass = (p: { children?: ReactNode }) => p.children ?? null;
  const components: Record<string, unknown> = Object.fromEntries([...src.matchAll(/<([A-Z]\w*)/g)].map((m) => [m[1], pass]));
  components.Flashcards = FlashcardsMarker;
  const tree = (Content as (p: object) => unknown)({ components });
  const out: { front: string; back: string }[] = [];
  collect(tree, out);
  return out;
}

/** Every flashcard of every written chapter (overviews included), with a stable id from its front text. */
export async function getAllCards(): Promise<ReviewCard[]> {
  const all: ReviewCard[] = [];
  for (const b of getBooks()) {
    const files = [{ file: "overview", n: 0, titleFa: "معرفی کتاب" }, ...b.chapters];
    for (const c of files) {
      const p = join(process.cwd(), "content", "books", b.slug, `${c.file}.mdx`);
      if (!existsSync(p)) continue;
      const seen = new Set<string>();
      for (const card of await cardsOf(p)) {
        const id = cardId(b.slug, c.file, card.front);
        if (seen.has(id)) continue;
        seen.add(id);
        all.push({ id, slug: b.slug, file: c.file, n: c.n, chapterFa: c.titleFa, bookFa: b.titleFa, color: b.color, ...card });
      }
    }
  }
  return all;
}

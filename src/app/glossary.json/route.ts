import { getGlossary } from "@/lib/glossary";
import { getBooks, fa } from "@/lib/books";

// Emitted once at build time as /glossary.json, used by the search palette and the in-text term preview.
export const dynamic = "force-static";

export async function GET() {
  const books = new Map(getBooks().map((b) => [b.slug, b]));
  const label = (s: string, f: string) => {
    const b = books.get(s);
    if (!b) return s;
    if (f === "overview") return `${b.titleFa} · معرفی`;
    return `${b.titleFa} · فصل ${fa(b.chapters.find((c) => c.file === f)?.n ?? 0)}`;
  };
  const terms = await getGlossary();
  return Response.json(terms.map((t) => ({ ...t, uses: t.uses.map((u) => ({ ...u, l: label(u.s, u.f) })) })));
}

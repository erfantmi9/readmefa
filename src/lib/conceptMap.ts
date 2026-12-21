import "server-only";
import { getGlossary, type GlossaryTerm } from "./glossary";
import { getSearchSections, type SearchSection } from "./searchText";
import { getBooks, fa } from "./books";
import { bookBoxes, termBox } from "./conceptMapGeometry";

/**
 * The concept map: the glossary terms that tie two or more books together, laid out once at build time.
 *
 * A term belongs to a book in one of two ways:
 * - "intro": the book introduces it with a <Term> (from the glossary);
 * - "mention": the book's text uses the English term at least MIN_MENTIONS times without introducing it.
 *   Only the English name counts: Persian wordings are often everyday words («طراحی», «کنترل») and would
 *   link almost everything. Acronyms and CamelCase names match case-sensitively (ReAct is not React), and an
 *   occurrence inside a longer glossary term does not count ("Context" inside "Bounded Context").
 */
/**
 * One book a term belongs to; f/id/h point at the section where it is introduced or first mentioned,
 * label names that chapter, ctx is the sentence that introduces it (intros only).
 */
export type MapLink = { book: string; kind: "intro" | "mention"; f: string; id: string; h: string; label: string; ctx: string; n: number };
export type MapTerm = { key: string; en: string; fa: string; x: number; y: number; links: MapLink[] };
/** Books come in the site's order, which runs from introductory to deep; reading paths follow it. */
export type MapBook = { slug: string; titleFa: string; color: string; icon: string; x: number; y: number; terms: number };
export type ConceptMap = { books: MapBook[]; terms: MapTerm[]; width: number; height: number };

const MIN_MENTIONS = 2;
const W = 1300;
const H = 950;

const stripAbbr = (s: string) => s.replace(/\s*\([^)]*\)\s*$/, "").trim();
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const caseSensitive = (en: string) => (en.match(/[A-Z]/g)?.length ?? 0) >= 2;

function termRegex(en: string) {
  return new RegExp(`(?<![A-Za-z])${escapeRe(en)}(?![A-Za-z])`, caseSensitive(en) ? "g" : "gi");
}

/** Mentions of `term` per book outside the books that introduce it, with the section of the first mention. */
function mentions(term: GlossaryTerm, longer: string[], sections: SearchSection[]) {
  const en = stripAbbr(term.en);
  if (en.length < 3) return [];
  const home = new Set(term.uses.map((u) => u.s));
  const re = termRegex(en);
  const blank = longer.map(termRegex);
  const found = new Map<string, { n: number; first: SearchSection }>();
  for (const sec of sections) {
    if (home.has(sec.s)) continue;
    let text = `${sec.h} ${sec.t}`;
    for (const b of blank) text = text.replace(b, " ");
    const n = text.match(re)?.length ?? 0;
    if (!n) continue;
    const cur = found.get(sec.s);
    if (cur) cur.n += n;
    else found.set(sec.s, { n, first: sec });
  }
  return [...found].filter(([, v]) => v.n >= MIN_MENTIONS).map(([book, v]): MapLink => ({ book, kind: "mention", f: v.first.f, id: v.first.id, h: v.first.h, label: "", ctx: "", n: v.n }));
}

/** Deterministic pseudo-random numbers, so every build draws the same map. */
function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/**
 * Books sit on a fixed ring; each term is pulled toward its books (introducing books pull harder) and
 * pushed away from other terms and from the books, so a term shared by two books settles between them.
 */
function layout(books: MapBook[], terms: MapTerm[]) {
  const cx = W / 2, cy = H / 2;
  books.forEach((b, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / books.length;
    b.x = cx + Math.cos(a) * 470;
    b.y = cy + Math.sin(a) * 360;
  });
  const at = new Map(books.map((b) => [b.slug, b]));
  for (const t of terms) {
    const r = rng(t.key);
    const ws = t.links.map((l) => (l.kind === "intro" ? 2 : 1));
    const sum = ws.reduce((a, b) => a + b, 0);
    t.x = t.links.reduce((s, l, i) => s + at.get(l.book)!.x * ws[i], 0) / sum + (r() - 0.5) * 60;
    t.y = t.links.reduce((s, l, i) => s + at.get(l.book)!.y * ws[i], 0) / sum + (r() - 0.5) * 60;
  }
  for (let step = 0; step < 500; step++) {
    const cool = 1 - step / 500;
    const fx = new Float64Array(terms.length), fy = new Float64Array(terms.length);
    terms.forEach((t, i) => {
      for (const l of t.links) {
        const b = at.get(l.book)!;
        const k = l.kind === "intro" ? 0.02 : 0.008;
        fx[i] += (b.x - t.x) * k;
        fy[i] += (b.y - t.y) * k;
      }
      for (const b of books) {
        const dx = t.x - b.x, dy = t.y - b.y, d2 = dx * dx + dy * dy + 1;
        if (d2 < 140 * 140) { fx[i] += (dx / Math.sqrt(d2)) * 10; fy[i] += (dy / Math.sqrt(d2)) * 10; }
      }
      for (let j = i + 1; j < terms.length; j++) {
        const o = terms[j];
        const dx = t.x - o.x, dy = (t.y - o.y) * 1.8, d2 = dx * dx + dy * dy + 0.01;
        if (d2 > 220 * 220) continue;
        const f = 2200 / d2;
        const d = Math.sqrt(d2);
        fx[i] += (dx / d) * f; fy[i] += (dy / d) * f;
        fx[j] -= (dx / d) * f; fy[j] -= (dy / d) * f;
      }
    });
    terms.forEach((t, i) => {
      const m = Math.hypot(fx[i], fy[i]), cap = 12 * cool + 0.5;
      const s = m > cap ? cap / m : 1;
      t.x = Math.min(W - 40, Math.max(40, t.x + fx[i] * s));
      t.y = Math.min(H - 30, Math.max(30, t.y + fy[i] * s));
    });
  }
  separateLabels(books, terms);
  for (const t of terms) { t.x = Math.round(t.x); t.y = Math.round(t.y); }
  for (const b of books) { b.x = Math.round(b.x); b.y = Math.round(b.y); }
}

/**
 * The forces only keep dots apart; labels are wide and still collide. Push every overlapping pair of
 * label boxes apart (mostly vertically, the cheap direction for wide labels) and push terms off the books
 * and their titles, until nothing overlaps or the passes run out.
 */
function separateLabels(books: MapBook[], terms: MapTerm[]) {
  const fixed = books.flatMap((b) => bookBoxes(b.x, b.y, H, b.titleFa));
  const boxOf = (t: MapTerm) => termBox(t.x, t.y, t.links.length, t.fa);
  const clamp = (t: MapTerm) => {
    const b = boxOf(t);
    if (b.x1 < 8) t.x += 8 - b.x1;
    if (b.x2 > W - 8) t.x -= b.x2 - (W - 8);
    t.y = Math.min(H - 14, Math.max(14, t.y));
  };
  for (let pass = 0; pass < 800; pass++) {
    let clashes = 0;
    for (let i = 0; i < terms.length; i++) {
      const a = terms[i];
      for (let j = i + 1; j < terms.length; j++) {
        const o = terms[j];
        const p = boxOf(a), q = boxOf(o);
        const ox = Math.min(p.x2, q.x2) - Math.max(p.x1, q.x1);
        const oy = Math.min(p.y2, q.y2) - Math.max(p.y1, q.y1);
        if (ox <= 0 || oy <= 0) continue;
        clashes++;
        if (oy <= ox * 1.5) {
          const d = oy / 2 + 0.5, s = a.y < o.y || (a.y === o.y && i < j) ? -1 : 1;
          a.y += s * d; o.y -= s * d;
        } else {
          const d = ox / 2 + 0.5, s = a.x < o.x ? -1 : 1;
          a.x += s * d; o.x -= s * d;
        }
      }
      for (const f of fixed) {
        const p = boxOf(a);
        const ox = Math.min(p.x2, f.x2) - Math.max(p.x1, f.x1);
        const oy = Math.min(p.y2, f.y2) - Math.max(p.y1, f.y1);
        if (ox <= 0 || oy <= 0) continue;
        clashes++;
        if (oy <= ox) a.y += (a.y < (f.y1 + f.y2) / 2 ? -1 : 1) * (oy + 0.5);
        else a.x += (a.x < (f.x1 + f.x2) / 2 ? -1 : 1) * (ox + 0.5);
      }
      clamp(a);
    }
    if (!clashes) break;
  }
}

/** "۲. ایندکس معکوس" -> "ایندکس معکوس": next to "فصل ۱۳ · " a leading number reorders into "فصل ۲۰۱۳" in RTL. */
const headingText = (h: string) => h.replace(/^[0-9۰-۹]+\s*[.)\-–:]\s*/, "");
const shorten = (s: string) => (s.length > 170 ? `${s.slice(0, 165).replace(/\s+\S*$/, "")} …` : s);

let cache: Promise<ConceptMap> | null = null;

export function getConceptMap(): Promise<ConceptMap> {
  return (cache ??= build());
}

async function build(): Promise<ConceptMap> {
  const [glossary, sections] = await Promise.all([getGlossary(), getSearchSections()]);
  const names = glossary.map((t) => stripAbbr(t.en));
  const heading = new Map(sections.map((x) => [`${x.s}|${x.f}|${x.id}`, x.h]));
  const terms: MapTerm[] = [];
  for (const t of glossary) {
    const en = stripAbbr(t.en);
    const longer = names.filter((n) => n !== en && n.length > en.length && n.toLowerCase().includes(en.toLowerCase()));
    const intro = new Map<string, MapLink>();
    for (const u of t.uses) if (!intro.has(u.s)) intro.set(u.s, { book: u.s, kind: "intro", f: u.f, id: u.id, h: heading.get(`${u.s}|${u.f}|${u.id}`) ?? "", label: "", ctx: shorten(u.ctx), n: t.uses.filter((x) => x.s === u.s).length });
    const links = [...intro.values(), ...mentions(t, longer, sections)];
    if (links.length < 2) continue;
    terms.push({ key: en.toLowerCase(), en: t.en, fa: t.fa[0].text, x: 0, y: 0, links });
  }
  const used = new Set(terms.flatMap((t) => t.links.map((l) => l.book)));
  const books: MapBook[] = getBooks()
    .filter((b) => used.has(b.slug))
    .map((b) => ({ slug: b.slug, titleFa: b.titleFa, color: b.color, icon: b.icon ?? "", x: 0, y: 0, terms: terms.filter((t) => t.links.some((l) => l.book === b.slug)).length }));
  const chapterLabel = new Map(getBooks().flatMap((b) => [[`${b.slug}|overview`, "معرفی کتاب"], ...b.chapters.map((c) => [`${b.slug}|${c.file}`, `فصل ${fa(c.n)}`])] as [string, string][]));
  for (const t of terms)
    for (const l of t.links) {
      l.label = chapterLabel.get(`${l.book}|${l.f}`) ?? "";
      l.h = headingText(l.h);
    }
  layout(books, terms);
  return { books, terms, width: W, height: H };
}

/**
 * Client-side full-text search over the chapters, tuned for Persian:
 * ي/ك → ی/ک, hamza/alef variants folded, diacritics and tatweel dropped, ZWNJ treated as a space
 * (so «پایگاه‌داده» = «پایگاه داده»), Persian/Arabic digits → Latin, Latin lowercased.
 */

const MAP: Record<string, string> = { "ي": "ی", "ى": "ی", "ئ": "ی", "ك": "ک", "ة": "ه", "أ": "ا", "إ": "ا", "ٱ": "ا", "ؤ": "و", "‌": " ", "‍": "" };
const DROP = /[ً-ٰٟـ]/; // harakat, superscript alef, tatweel

function foldChar(c: string): string {
  if (DROP.test(c)) return "";
  if (c in MAP) return MAP[c];
  const code = c.charCodeAt(0);
  if (code >= 0x06f0 && code <= 0x06f9) return String(code - 0x06f0); // ۰-۹
  if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660); // ٠-٩
  return c.toLowerCase();
}

/** Folded text plus, for each folded char, its index in the original (to cut and highlight snippets). */
export function foldWithMap(s: string): { text: string; map: number[] } {
  let text = "";
  const map: number[] = [];
  let lastSpace = true;
  for (let i = 0; i < s.length; i++) {
    let f = foldChar(s[i]);
    if (/\s/.test(f)) f = " ";
    for (const ch of f) {
      if (ch === " ") {
        if (lastSpace) continue;
        lastSpace = true;
      } else lastSpace = false;
      text += ch;
      map.push(i);
    }
  }
  return { text, map };
}

/** Same folding as foldWithMap, done with native replaces: used for the whole index, where speed matters. */
export const fold = (s: string) =>
  s
    .replace(/[\u064B-\u065F\u0670\u0640\u200d]/g, "")
    .replace(/[يىئ]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[أإٱ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .toLowerCase()
    .replace(/[\s\u200c]+/g, " ")
    .trim();

export function tokens(q: string) {
  return [...new Set(fold(q).split(" ").filter((w) => w.length > 1 || /\d/.test(w)))];
}

function count(hay: string, w: string, cap = 20) {
  let n = 0;
  for (let i = hay.indexOf(w); i >= 0 && n < cap; i = hay.indexOf(w, i + w.length)) n++;
  return n;
}

export type Section = { s: string; f: string; id: string; h: string; t: string };
export type PreparedSection = Section & { ft: string; fh: string };

export function prepare(sections: Section[]): PreparedSection[] {
  return sections.map((x) => ({ ...x, ft: fold(x.t), fh: fold(x.h) }));
}

/**
 * Sections containing every query word. Score: heading hits weigh most, then how often the words appear;
 * an exact phrase match gets a bonus. At most `perChapter` sections per chapter, so one chapter can't flood the list.
 */
export function searchSections(all: PreparedSection[], q: string, limit = 30, perChapter = 3) {
  const words = tokens(q);
  if (!words.length) return [];
  const phrase = words.length > 1 ? words.join(" ") : "";
  const scored: { x: PreparedSection; score: number }[] = [];
  for (const x of all) {
    let score = 0;
    let ok = true;
    for (const w of words) {
      const inH = x.fh.includes(w);
      const n = count(x.ft, w);
      if (!inH && !n) {
        ok = false;
        break;
      }
      score += (inH ? 12 : 0) + Math.min(n, 8) + (n ? 2 : 0);
    }
    if (!ok) continue;
    if (phrase && (x.ft.includes(phrase) || x.fh.includes(phrase))) score += 10;
    scored.push({ x, score });
  }
  scored.sort((a, b) => b.score - a.score);
  const per = new Map<string, number>();
  const out: PreparedSection[] = [];
  for (const { x } of scored) {
    const k = `${x.s}/${x.f}`;
    const c = per.get(k) ?? 0;
    if (c >= perChapter) continue;
    per.set(k, c + 1);
    out.push(x);
    if (out.length >= limit) break;
  }
  return out;
}

/** A ~`size`-char window of `text` around the first query word, split into plain/marked parts for rendering. */
export function snippet(text: string, words: string[], size = 160): { text: string; hit: boolean }[] {
  const { text: f, map } = foldWithMap(text);
  let first = -1;
  for (const w of words) {
    const i = f.indexOf(w);
    if (i >= 0 && (first < 0 || i < first)) first = i;
  }
  const centre = first < 0 ? 0 : map[first];
  let start = Math.max(0, centre - Math.round(size * 0.35));
  let end = Math.min(text.length, start + size);
  start = Math.max(0, end - size);
  // don't cut words in half
  if (start > 0) start = text.indexOf(" ", start) + 1 || start;
  if (end < text.length) end = text.lastIndexOf(" ", end) > start ? text.lastIndexOf(" ", end) : end;

  // mark every occurrence of every word inside the window
  const marks: [number, number][] = [];
  for (const w of words) {
    for (let i = f.indexOf(w); i >= 0; i = f.indexOf(w, i + w.length)) {
      const a = map[i], b = map[i + w.length - 1] + 1;
      if (b <= start || a >= end) continue;
      marks.push([Math.max(a, start), Math.min(b, end)]);
    }
  }
  marks.sort((a, b) => a[0] - b[0]);
  const parts: { text: string; hit: boolean }[] = [];
  let pos = start;
  for (const [a, b] of marks) {
    if (a < pos) continue;
    if (a > pos) parts.push({ text: text.slice(pos, a), hit: false });
    parts.push({ text: text.slice(a, b), hit: true });
    pos = b;
  }
  if (pos < end) parts.push({ text: text.slice(pos, end), hit: false });
  if (start > 0) parts.unshift({ text: "… ", hit: false });
  if (end < text.length) parts.push({ text: " …", hit: false });
  return parts;
}

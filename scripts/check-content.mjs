// Compiles every MDX file under content/books, renders it with stub components,
// and validates book.json + component props. Usage: npm run check [-- <slug>]
import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import * as runtime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "content", "books");
const only = process.argv[2];

const KNOWN = [
  "Callout", "KeyIdea", "Analogy", "Term", "Example",
  "Steps", "Compare", "Table", "Timeline", "CardGrid",
  "Mermaid", "Flow", "Layers",
  "BarChart", "LineChart", "PieChart", "RadarChart",
  "ReplicationDemo", "ShardingDemo", "LSMTreeDemo", "PercentilesDemo", "IsolationDemo",
  "SeventyPercentDemo", "PromptBuilder", "TestPyramid", "CareerLadder",
  "BigORace", "BinarySearchDemo", "SortingDemo", "CallStackDemo", "HashTableDemo", "BSTDemo",
  "GraphSearchDemo", "KnapsackDemo", "KNNDemo",
  "SamplingDemo", "RAGDemo", "InferenceLatencyDemo",
  "Quiz", "Flashcards",
];

const isArr = (v) => Array.isArray(v) && v.length > 0;
const isStr = (v) => typeof v === "string" && v.trim().length > 0;

const validators = {
  Steps: (p) => isArr(p.items) && p.items.every(isStr) || "items must be a non-empty string[]",
  Compare: (p) =>
    (p.left && p.right && isArr(p.left.items) && isArr(p.right.items) && isStr(p.left.title) && isStr(p.right.title)) ||
    "left/right need { title, items[] }",
  Table: (p) => (isArr(p.headers) && isArr(p.rows) && p.rows.every((r) => Array.isArray(r) && r.length === p.headers.length)) ||
    "rows must be arrays with headers.length cells",
  Timeline: (p) => (isArr(p.items) && p.items.every((i) => isStr(i.title))) || "items need title",
  CardGrid: (p) => (isArr(p.items) && p.items.every((i) => isStr(i.title))) || "items need title",
  Mermaid: (p) => isStr(p.chart) || "chart string required",
  Flow: (p) => (isArr(p.nodes) && p.nodes.every(isStr)) || "nodes must be string[]",
  Layers: (p) => (isArr(p.items) && p.items.every((i) => isStr(i.title))) || "items need title",
  BarChart: (p) => (isArr(p.data) && isArr(p.series) && p.series.every((s) => p.data.some((d) => typeof d[s.key] === "number"))) ||
    "data[] and series[] with numeric keys required",
  LineChart: (p) => (isArr(p.data) && isArr(p.series) && p.data.every((d) => (p.xKey ?? "x") in d)) || 'data[], series[] required, and every point needs the xKey field (default "x")',
  PieChart: (p) => (isArr(p.data) && p.data.every((d) => isStr(d.name) && typeof d.value === "number")) || "data needs {name,value}",
  RadarChart: (p) => (isArr(p.data) && isArr(p.series) && p.data.every((d) => isStr(d.axis))) || "data needs axis, series[]",
  Quiz: (p) =>
    (isArr(p.questions) &&
      p.questions.every((q) => isStr(q.q) && isArr(q.options) && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)) ||
    "questions need q, options[], answer (0-based, in range)",
  Flashcards: (p) => (isArr(p.cards) && p.cards.every((c) => isStr(c.front) && isStr(c.back))) || "cards need front/back",
  Term: (p) => isStr(p.en) || "en required",
  SortingDemo: (p) => ["selection", "quick"].includes(p.algorithm ?? "selection") || 'algorithm must be "selection" or "quick"',
  GraphSearchDemo: (p) => ["bfs", "dijkstra"].includes(p.algorithm ?? "bfs") || 'algorithm must be "bfs" or "dijkstra"',
  CallStackDemo: (p) => ["factorial", "countdown", "sum"].includes(p.fn ?? "factorial") || 'fn must be "factorial", "countdown" or "sum"',
};

let errors = 0;
// Chapters listed in book.json without an .mdx file yet; the site shows them as "coming soon"
const planned = [];
// English term → Persian wordings → where; used to warn about the same term translated differently
const termFa = new Map();
const textOf = (c) => (typeof c === "string" || typeof c === "number" ? String(c) : Array.isArray(c) ? c.map(textOf).join("") : c?.props ? textOf(c.props.children) : "");
let currentLabel = "";
const fail = (file, msg) => {
  errors++;
  console.error(`✗ ${file}: ${msg}`);
};

function makeComponents(file, used) {
  const comps = {};
  for (const name of KNOWN) {
    comps[name] = (props) => {
      used.add(name);
      if (name === "Term" && typeof props.en === "string") {
        // "(RAG)"-style trailing abbreviations, ZWNJ vs space and letter case don't count as a different wording
        const strip = (s) => s.replace(/\s*\([A-Za-z][^)]*\)\s*$/, "").trim();
        const key = strip(props.en).toLowerCase().replace(/\s+/g, " ");
        const fa = strip(textOf(props.children)).replace(/\u200c/g, " ").replace(/\s+/g, " ").toLowerCase();
        const m = termFa.get(key) ?? new Map();
        m.set(fa, [...(m.get(fa) ?? []), currentLabel]);
        termFa.set(key, m);
      }
      const v = validators[name];
      if (v) {
        const r = v(props);
        if (r !== true) fail(file, `<${name}> ${r}`);
      }
      return runtime.jsx("div", { children: props.children ?? null });
    };
  }
  return comps;
}

async function checkMdx(path, label) {
  const src = readFileSync(path, "utf8");
  const words = src.replace(/[`{}<>\[\]()"=#*_\-:,.|/\\]/g, " ").split(/\s+/).filter(Boolean).length;
  try {
    const { default: Content } = await evaluate(src, { ...runtime, remarkPlugins: [remarkGfm], baseUrl: import.meta.url });
    const used = new Set();
    const missing = new Set();
    const components = new Proxy(makeComponents(label, used), {
      get(t, k) {
        if (typeof k === "string" && /^[A-Z]/.test(k) && !(k in t)) {
          missing.add(k);
          return () => null;
        }
        return t[k];
      },
      has() { return true; },
    });
    renderToStaticMarkup(runtime.jsx(Content, { components }));
    for (const m of missing) fail(label, `unknown component <${m}>`);
    return { words, used };
  } catch (e) {
    const where = e.place ? ` (line ${e.place.line ?? e.place.start?.line})` : e.line ? ` (line ${e.line})` : "";
    fail(label, `${e.reason ?? e.message}${where}`);
    return { words, used: new Set() };
  }
}

const slugs = readdirSync(ROOT).filter((d) => !only || d === only);
for (const slug of slugs) {
  const dir = join(ROOT, slug);
  const bookPath = join(dir, "book.json");
  if (!existsSync(bookPath)) { fail(slug, "book.json missing"); continue; }
  let book;
  try { book = JSON.parse(readFileSync(bookPath, "utf8")); } catch (e) { fail(`${slug}/book.json`, e.message); continue; }
  for (const k of ["slug", "title", "titleFa", "author", "color", "tagline", "chapters"]) if (!book[k]) fail(`${slug}/book.json`, `missing ${k}`);
  const files = [{ file: "overview", titleFa: "معرفی" }, ...(book.chapters ?? [])];
  let total = 0;
  for (const ch of files) {
    const p = join(dir, `${ch.file}.mdx`);
    const label = `${slug}/${ch.file}.mdx`;
    if (!existsSync(p)) {
      if (ch.file === "overview") fail(label, "file missing");
      else { planned.push(label); console.log(`… ${label}  not written yet (shown as coming soon)`); }
      continue;
    }
    currentLabel = label;
    const { words, used } = await checkMdx(p, label);
    total += words;
    const visuals = [...used].filter((n) => !["Callout", "KeyIdea", "Term", "Example", "Analogy", "Quiz", "Flashcards"].includes(n));
    const warn = [];
    if (ch.file !== "overview" && !used.has("Quiz")) warn.push("no Quiz");
    if (!used.has("Flashcards")) warn.push("no Flashcards");
    if (visuals.length < 3) warn.push(`only ${visuals.length} visual component types`);
    console.log(`${warn.length ? "!" : "✓"} ${label}  ~${words} words  [${[...used].join(", ")}]${warn.length ? "  ⚠ " + warn.join(", ") : ""}`);
  }
  console.log(`  ${slug}: ~${total} words total\n`);
}

const mixed = [...termFa.entries()].filter(([, m]) => m.size > 1);
if (mixed.length) {
  console.log(`⚠ ${mixed.length} term(s) use different Persian wordings (see /glossary → «معادل‌های ناهماهنگ»):`);
  for (const [en, m] of mixed) console.log(`   ${en}: ${[...m.entries()].map(([fa, where]) => `«${fa}» (${where.join(", ")})`).join(" / ")}`);
  console.log("");
}

if (planned.length) console.log(`… ${planned.length} chapter(s) listed in book.json but not written yet\n`);

if (errors) { console.error(`\n${errors} error(s)`); process.exit(1); }
console.log("All content OK");

# Readme.fa: initial audit

Date: 2026-12-22. Based on the repository at commit `3655abe` and the live site https://rdme.ir.

## 1. Architecture

- **Framework:** Next.js 16.5 (App Router, Turbopack), React 19, Tailwind 4, `output: "export"`. The site is fully static and served by Vercel's CDN, with no server functions, database or user accounts.
- **Content model:** `content/books/<slug>/book.json` holds book metadata and the chapter list. Each written chapter is `chNN.mdx`, plus an optional `overview.mdx`. Chapters that are listed but not written yet are treated as "planned" (`hasContent()` in `src/lib/books.ts`). Book order is fixed in `ORDER` in `src/lib/books.ts`.
- **Book metadata available:** title, subtitle, Persian title, author (EN/FA), year, edition, level, tagline, description, colour, parts, and per-chapter title, summary and minutes. **Not available:** publisher, category/topic, source URL, review date.
- **Generated data:**
  - search index (`search-index.json`, `search-text.json`)
  - glossary (`glossary.json`, built from `<Term>` markers)
  - review cards (`review-cards.json`, built from `<Flashcards>`)
  - concept map (`src/lib/conceptMap.ts`)
- **User state** is kept in `localStorage` only:
  - reading progress and read marks (`src/components/Progress.tsx`)
  - spaced-repetition review (`src/lib/srs.ts`, `src/components/review/*`)
  - theme
  - offline saving (`src/components/pwa/*`)
- **Design tokens:** CSS variables in `src/app/globals.css`, with a light and a dark (`.dark`) set. There is one accent per book (`book.color`) and the site accent is `#c2410c`. Fonts are Vazirmatn (Persian) and JetBrains Mono (code).
- **SEO:**
  - `src/lib/seo.ts` builds per-page title, description, canonical and Open Graph tags.
  - `sitemap.ts` and `robots.ts` exist.
  - The share image `public/og.png` was added in `2c4c66a`, which is not pushed yet.

## 2. Pages and user journeys

| Route | File | Purpose |
|---|---|---|
| `/` | `src/app/page.tsx` | Hero, continue reading, shelf of 6 books |
| `/books/[slug]` | `src/app/books/[slug]/page.tsx` | Book hero, overview MDX, chapter route map |
| `/books/[slug]/[chapter]` | `src/app/books/[slug]/[chapter]/page.tsx` | Reading page: chapters rail, article, on-this-page TOC, progress, prev/next |
| `/review` | `src/app/review/page.tsx` | Daily spaced-repetition session over read chapters |
| `/glossary` | `src/app/glossary/page.tsx` | Searchable EN/FA glossary with the sentence that introduces each term |
| `/map` | `src/app/map/page.tsx` | Concept map: book pairs, bridge concepts, network |
| `/playground` | `src/app/playground/page.tsx` | Developer page that renders every demo; no explanations, excluded in robots.txt |
| `/offline` | `src/app/offline/page.tsx` | Chapters saved for offline reading |

Main journey: home → book → chapter → next chapter, with search (Ctrl K) available from every page.
Secondary journeys:
- daily review
- glossary lookup
- concept map exploration

## 3. What already works well (keep)

- **Reading page:**
  - sticky chapters rail on large screens and a bottom sheet on mobile (`MobileChapterNav`)
  - on-this-page TOC
  - scroll progress with time left
  - mark-as-read
  - prev/next with the next chapter's summary
- **Search:** full-text search across all chapters, with Persian normalisation (`src/lib/search.ts`), keyboard navigation and a dialog role (`CommandPalette.tsx`).
- **Status kept apart:** content status ("در حال نگارش · x از y فصل") and the reader's own progress (`ChapterTicks`, "هنوز شروع نکرده‌ای") are already shown separately on the shelf.
- **Interactive demos:** 21 registered, 20 of them used in chapters (`src/components/demos/*`, lazy-loaded via `src/components/mdx/lazy.tsx`), each placed inside the chapter it explains.
- **Learning tools:** a glossary, a concept map and spaced repetition already exist. Phase 3 items such as the "knowledge graph" and "flashcards" are not missing.
- **Night reading:** dark mode is softened for long reading at night (`fe3434f`).

## 4. Findings

### P0: critical
None found. No broken routes, data loss or blocking accessibility failures were seen. Search, reading, progress and review all work on the live site.

### P1: high impact

1. **The main navigation hides most of the product.** The header in `src/app/layout.tsx` only has search, review and the theme toggle. The glossary, the concept map and the demos are reachable only from the footer, and there is no "about" page. A new visitor cannot see that these features exist.
2. **The hero doesn't say what the product is.**
   - The headline in `src/app/page.tsx` is a hook, not a definition.
   - The stats are inside the hero, which competes with the main message.
   - The primary action is a search box; there is no clear "browse the library" action.
3. **The interactive demos are not discoverable.**
   - The 20 demos exist only inside chapters.
   - The only overview (`/playground`) is a developer page with no titles, explanations or links to chapters, and it is labelled "آزمایشگاه دموها" in the footer.
   - `InferenceLatencyDemo` is registered in `src/mdx-components.tsx` but used in no chapter.
4. **The homepage doesn't explain the value.** After the hero there is only the shelf. Nothing explains what a chapter contains, nor the review, glossary or map features.
5. **The book page has an empty stat label.** In `src/app/books/[slug]/page.tsx`, `book.edition ?? "سال انتشار"` is used, but four books have `"edition": ""`. The year stat then shows an empty label (fse, fsa-arch, vibe-coding, ai-engineering).
6. **No statement of what the content is.** Nothing on the site says that chapters are original Persian educational explanations rather than translations, that the site is not affiliated with the publishers, or who to report errors to. The footer has a single line: "خلاصه و توضیح آموزشی… برای مطالعه‌ی شخصی".

### P2: important

7. **Shelf cards don't show the chapter count**, and they show reading time for all listed chapters, including unwritten ones. Content status appears only when a book is incomplete; complete books have no "complete" signal.
8. **The book page hides the cover on mobile** (`hidden … md:flex`), so on phones the book has no visual identity.
9. **No skip link, and focus styles are inconsistent.** There is no "skip to content" link (`layout.tsx`). Focus-visible styles exist only for hero buttons (`globals.css` lines 263–265); elsewhere the browser default ring is used, and `outline-none` on inputs relies on a border colour change.
10. **The book order is presented as "ترتیب پیشنهادی برای خواندن"**, with no explanation of why that order is suggested.
11. **Book metadata has no publisher or source**, so the "credibility" block in the brief (publisher, source, review date) cannot be shown without adding verified data.

### P3: optional / future

12. **Category filters:** with 6 books, filters would add UI without helping discovery. A `topic` field could be added to `book.json` later.
13. **Reading paths:** the current order is a single path. Defining several paths needs editorial decisions about prerequisites, so this is deferred.
14. **Structured data:** a `Book`/`Course` schema could be misleading, since the site neither sells nor publishes these books. Deferred.
15. **Copyright review:** see section 6.

## 5. Responsive and accessibility notes

- **Mobile hero:** the stats strip and the two actions stack correctly. The hero is about 820px tall on mobile, so the shelf starts below the fold; moving the stats out of the hero helps.
- **Chapter page:** code blocks and tables scroll horizontally, and Mermaid diagrams scale. This was checked in earlier sessions on ch08–ch10.
- **Reduced motion:** respected (`globals.css`, two `prefers-reduced-motion` blocks).
- **Images:** covers have alt text (`BookCover.tsx`).
- **Demos:** they use buttons and inputs (keyboard reachable), not hover-only interactions.

## 6. Legal and credibility risk (needs owner decision, not changed)

- **Covers:** `public/covers/*.webp` are the publishers' cover images (O'Reilly, Manning, etc.), and they now also appear in the share image `public/og.png`. Cover use for identification is common, but it is not licensed.
- **Content:** chapters are original Persian explanations organised chapter by chapter, following each book's structure. Some numbers and examples are attributed to the books. The site does not claim to be a translation, and the footer calls it an educational summary and explanation for personal study.
- **Recommendation:**
  - Keep the explicit "not a translation, not affiliated, buy the original" statement (added on the about page in phase 1).
  - Have the owner decide whether to keep the covers in the share image and on public pages.
  - Do not add excerpts from the books.

## 7. Recommended order

- **Phase 1 (this pass):**
  - navigation
  - hero with the brief's copy, and stats moved out of the hero
  - homepage sections: library, why Readme.fa, lab teaser
  - a real `/lab` page built from the demos actually used in chapters
  - `/about` page with the content statement
  - book card status and chapter count
  - book page fixes (edition label, mobile cover)
  - skip link and focus styles
- **Phase 2:**
  - use `InferenceLatencyDemo` in AI Engineering ch09
  - explain the suggested reading order
  - topic metadata if more books are added
  - search result types (books and glossary terms, not only chapter text)
- **Phase 3:** reading paths, structured data and further cross-linking. Only once the content supports them.

# Implementation plan

Each phase is incremental and reviewable. Existing features stay: reading page, search, review, glossary, concept map, offline mode, demos.

## Phase 1: core experience (done, 2026-12-22; see CHANGELOG.md)

| # | Change | Files | Audit ref |
|---|---|---|---|
| 1 | Header navigation: کتابخانه، آزمایشگاه، واژه‌نامه، نقشه‌ی مفهومی، درباره. Active state; inline from 1024px, a scrollable row below that | `src/components/SiteNav.tsx` (new), `src/app/layout.tsx` | P1-1 |
| 2 | Hero: the brief's copy (eyebrow, heading, supporting text, primary "مشاهده کتابخانه", secondary "درباره کتابخانه", search placeholder) | `src/app/page.tsx`, `src/components/CommandPalette.tsx` | P1-2 |
| 3 | Stats moved to a strip under the hero; numbers computed from content (books, written chapters, hours of written chapters, demos used in chapters) | `src/app/page.tsx`, `src/lib/demos.ts` (new) | P1-2 |
| 4 | Homepage sections after the shelf: "چرا Readme.fa" (what a chapter contains and the learning tools, each linking to the real feature) and a lab teaser | `src/app/page.tsx` | P1-4 |
| 5 | `/lab`: every demo that appears in a chapter, with a title, what it teaches, and a link to its book and chapter. The chapter list is found by scanning the MDX at build time, so it cannot drift | `src/app/lab/page.tsx` (new), `src/lib/demos.ts` (new) | P1-3 |
| 6 | `/about`: what Readme.fa is and isn't, how a chapter is built, the books with authors and years from `book.json`, not a translation and not affiliated with the publishers, how to report errors | `src/app/about/page.tsx` (new) | P1-6 |
| 7 | Shelf cards: chapter count, and a "کامل" or "در حال نگارش" content badge kept apart from the reader's own progress | `src/app/page.tsx` | P2-7 |
| 8 | Book page: drop the empty edition label; show the cover on mobile | `src/app/books/[slug]/page.tsx` | P1-5, P2-8 |
| 9 | Skip link, plus one global focus-visible style for links and buttons | `src/app/layout.tsx`, `src/app/globals.css` | P2-9 |
| 10 | Sitemap and robots: add `/lab` and `/about` | `src/app/sitemap.ts` | — |

**Not done in phase 1, by decision:**
- No category filters: 6 books.
- No new user accounts.
- No change to URLs.
- No removal of covers, pending an owner decision (audit §6).

## Phase 2: discovery and learning (items 1–3 done 2026-12-22; reading paths still to define)

- Add `InferenceLatencyDemo` to AI Engineering ch09, where it fits the TTFT/TPOT section.
- Explain the suggested reading order on the homepage shelf.
- Search: add books and glossary terms as result types next to chapter text (reuse `search-index.json` and `glossary.json`).
- Reading paths, only with explicit prerequisites taken from the books.

## Phase 3: long-term

- Concept relationships typed as explains, requires or demonstrates, built on the existing concept map data.
- Structured data, only if it can be accurate.

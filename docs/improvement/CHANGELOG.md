# Changelog

## Phase 2 (end) and phase 3 (first pass), 2026-12-22

### Reading paths: `/paths` (phase 2, item 4)
- `content/paths.json` defines three paths: backend and data systems; architecture and system design; AI product engineering.
- Each path has who it is for, a goal, an optional prerequisite path, and steps. Each step is a book, its chapters, and a sentence on why it comes there. A step can be marked optional (AI Engineering ch07–08).
- The "why" sentences were checked against the chapters; for example, DDIA ch04 uses the hash index and B-tree from Grokking ch05 and ch08.
- `src/lib/paths.ts` resolves the paths against the books and **fails the build** if a path names an unknown book or path, or an unwritten chapter.
- Study time is computed from the chapter minutes, leaving out optional steps.
- Progress per path is read from the browser's read marks: a new `useAllRead()` in `Progress.tsx` and a new `PathProgress` component. Each chapter row also shows `ReadDot`.
- "مسیرها" was added to the nav. On phones the map link reads "نقشه" so all 6 links fit at 375px.
- The homepage has a paths section after the lab teaser. `/paths` is in the sitemap.

### Relationships (phase 3)
- **Chapter pages:** a new section, "این مفهوم‌ها در کتاب‌های دیگر" (`src/components/ChapterConnections.tsx`), sits before "mark as read".
  - It lists up to 6 concept-map terms that this chapter introduces or mentions, each with links to the section in the other books where the same idea appears.
  - It reuses `getConceptMap()`, so there is no second source of relationships; 55 of 75 chapters have such terms.
- **Book pages:** a new section, "دموهای تعاملی این کتاب", lists each demo with what it teaches and a link to its chapter (`getDemoUses()`).

### Structured data (phase 3)
- `src/lib/seo.ts` gains `learningResource`, `bookThing`, `websiteLd` and `ldJson`.
  - Book and chapter pages are `LearningResource` entries in `fa` whose `about` is the `Book` (title, authors, year from `book.json`). Chapters add `timeRequired` and `isPartOf` pointing at the book page.
  - The homepage is a `WebSite` with no `SearchAction`, because search has no URL endpoint.
- Nothing claims the site publishes, sells or translates the books. `<` is escaped in the JSON.

### Tested
- `npm run check`, `tsc`, `lint`, `build`: all pass.
- JSON-LD parsed from `out/` for home, all 6 book pages and a chapter. Authors split correctly (e.g. "Martin Kleppmann", "Chris Riccomini").
- **Browser at 375 (dark):**
  - `/paths`: 3 paths; "مسیرها" active; the nav fits (375/375).
  - With DDIA ch06 marked read (temporarily; the previous storage was restored), path 1 showed "۱ از ۱۳" and the read mark.
  - `/books/fse/ch08`: 6 connected terms with links. The duplicate name for terms like ACID was hidden.

## Phase 2: discovery (2026-12-22)

### Unused demo placed
- `InferenceLatencyDemo` now sits in AI Engineering ch09, after the goodput paragraph about the latency and throughput trade-off, with a sentence on what to try.
- Its lab description was rewritten to match the demo (inputs, outputs, TTFT, TPOT, batch, streaming).
- The lab and the homepage count went from 20 to 21 by themselves, because the counts are computed from the chapters.

### Books and authors in search
- `IndexBook` (and so `/search-index.json`) now carries `author` and `authorFa`.
- The search dialog has a new "کتاب‌ها" group at the top. It matches the Persian or English title or the author (e.g. «Kleppmann») and opens the book page.
- Group headers are placed by index, so keyboard navigation stays continuous across books, chapters, glossary and text.
- The palette's placeholder and dialog label mention books and authors.
- **Files:** `src/lib/books.ts`, `src/components/CommandPalette.tsx`.

### Why each book is where it is
- A new optional `shelfNote` in `book.json`, written for all 6 books, says why the book sits at that point in the order and what it uses from earlier books.
- Each note was checked against the written chapters. For example, the DDIA note cites the hash and tree material from Grokking and the distributed styles from FSA ch13–17; FSA ch09 is not written, so it is not cited.
- The note shows under each book's tagline on the homepage, and the shelf intro was reworded to match.
- **Files:** `content/books/*/book.json`, `src/lib/books.ts`, `src/app/page.tsx`.

### Tested
- `npm run check`, `tsc`, `lint`, `build`: all pass. `search-index.json` has 6 author fields.
- **Browser at 375 (dark):**
  - «Kleppmann» → DDIA.
  - «معماری» → book, chapters, glossary and text, in that order; Enter → `/books/fsa-arch`.
  - The ch09 demo renders and its sliders work.
  - 6 shelf notes are visible; the stats strip shows 21 demos.

## Phase 1: core experience (2026-12-22)

### Navigation (audit P1-1)
- **Change:**
  - New `src/components/SiteNav.tsx`: کتابخانه، آزمایشگاه، واژه‌نامه، نقشه‌ی مفهومی، درباره, with `aria-current` on the active section.
  - From 1024px it is inline in the header; below that it is a scrollable row under the header.
  - The row stays outside the sticky header, so the header keeps its 64px height, and the progress bar and glossary letter bar (`top-16`) are unaffected.
- **Why:** glossary, map and demos were reachable only from the footer.
- **Files:** `src/app/layout.tsx`, `src/components/SiteNav.tsx`.

### Homepage (audit P1-2, P1-4, P2-7)
- **Hero:**
  - The brief's copy: eyebrow, heading «دانش مهندسی نرم‌افزار، به زبان فارسی.», supporting text.
  - Primary "مشاهده‌ی کتابخانه", secondary "درباره‌ی کتابخانه".
  - Search moved below the actions, with the placeholder «نام کتاب یا موضوع موردنظرت را جست‌وجو کن…».
- **Stats:** moved out of the hero into a strip under it. The numbers are books, published chapters, reading hours of published chapters, and demos used in chapters, all computed at build time.
- **Mobile:** the decorative hero stage (covers and floating cards) is hidden below 640px, because the shelf right below shows the same covers. The shelf now starts about one screen earlier.
- **Shelf cards:**
  - chapter count
  - reading time counted from published chapters only (it used to include unwritten chapters at a default of 10 minutes)
  - a content status badge: "همه‌ی فصل‌ها منتشر شده" or "در حال نگارش · x از y فصل"
  - Content status stays separate from the reader's own progress (`ChapterTicks`).
- **New sections:**
  - "چرا Readme.fa" with 4 items, each linking to the real feature.
  - A lab teaser with 4 hand-picked demos linking to their chapters.
  - A short "not a translation" note linking to `/about`.
- **Files:** `src/app/page.tsx`, `src/app/globals.css` (hero actions, `.stats-strip`, mobile stage), `src/components/CommandPalette.tsx` (placeholder; truncates instead of wrapping).

### Lab: `/lab` (audit P1-3)
- **Change:** a new page listing every demo used in a chapter, grouped by book.
  - Each entry has a title, what it teaches, and links to every chapter that uses it.
  - **"همین‌جا اجرا کن"** runs it in place with the same props as its chapter.
  - Demos load only when asked, through the existing `next/dynamic` registry.
- **How the data stays correct:** `src/lib/demos.ts` scans the chapter MDX at build time, so the list and the count can't drift from the content. Descriptions were checked against each demo's code.
- **Files:** `src/app/lab/page.tsx`, `src/lib/demos.ts`, `src/components/LabDemo.tsx`.
- `/playground` is unchanged: still a developer page, excluded in robots.txt, and no longer linked from the footer.

### About: `/about` (audit P1-6)
- **Content:**
  - what Readme.fa is
  - what a chapter contains
  - what the text is not: not a translation, not affiliated, not a replacement for the book
  - the shelf with title, author and year from `book.json`
  - how to use the site
  - a privacy note (progress stays in the browser; verified: no analytics in the code)
- **Claims removed:** two claims were taken out because they couldn't be verified: that book numbers are always marked «کتاب می‌گوید» (only 2 of 75 chapters do this), and that chapters are compared with the book's text.

### Book page (audit P1-5, P2-8)
- The empty edition label is fixed (`??` → `||`); books with `"edition": ""` now show "سال انتشار".
- The cover now shows on phones (a small `CoverFace` above the title).
- "→ همه‌ی کتاب‌ها" now goes to `/#books`.

### Accessibility (audit P2-9)
- A skip link "پرش به محتوای اصلی" is the first Tab stop; `<main id="main">`.
- One global `:focus-visible` outline in the accent colour for links, buttons and inputs. Inputs that intentionally use `outline-none` are left out, because their container shows focus.
- The homepage sections have `aria-labelledby` pointing at real heading ids.

### SEO
- `/lab` and `/about` have `pageMeta` (title, description, canonical, OG) and are in the sitemap.

### Tested
- `npm run check` (All content OK), `tsc --noEmit`, `npm run lint`, `npm run build`: all pass.
- **Browser, dev server:**
  - Homepage at 375 (dark), 768 and 1024. At 768 the header overflowed, so the inline nav was moved to ≥1024.
  - `/lab` at 375: 20 demos in 4 books; BFS ran inline with its chapter props.
  - `/books/fse` at 375: cover visible, "سال انتشار" label.
  - `/about` at 375.
  - `/books/ddia/ch06` at 1280: header 64px, progress bar at 64px, rails intact, "کتابخانه" active.
  - Keyboard: the first Tab focuses the skip link with a visible outline.
- No new console errors. The one error seen came from a half-applied edit during development and is gone.

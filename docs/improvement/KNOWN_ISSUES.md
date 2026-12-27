# Known issues and open decisions

## Needs the owner's decision
1. **Publisher covers.** `public/covers/*.webp`, and the share image `public/og.png`, use the publishers' cover art. This is common for identifying a book, but it is not licensed. Keep, replace with the generated `CoverArt`, or keep only on book pages?
2. **Contact or error-report channel.** The about page has no way to report a mistake. A public GitHub issues link or an email would identify the owner, so it was left out.
3. **Push.** Vercel has a deploy limit, so work is committed locally and pushed in batches when the owner asks.

## Limitations (not bugs)
- **Graph demos on phones:** they scroll horizontally (`min-w-[480px]` inside `overflow-x: auto`), in chapters and on `/lab`. This is existing behaviour.
- **Metadata:** `book.json` has no publisher, source URL or review date, so the credibility block in the brief can only show title, author, year and edition.
- **Reading paths are suggestions:** they are built from the written chapters only. The architecture path skips FSA ch23–24, which aren't written, and by choice ch11 (pipeline, a niche style), ch20 (risk analysis), ch21 (diagramming and presenting) and ch22 (making teams effective), to keep the path's length reasonable; once they are, `content/paths.json` should add them (the build fails if a path points at an unwritten chapter, so nothing breaks in the meantime). There are no category filters: with 8 books they would be near-empty.
- **Cross-book connections:** these come from the existing concept map, which links glossary terms by their English name. A few links come from a passing mention (e.g. "Cache" in Grokking ch02 about memory), so they are related, not equivalent. 20 of 75 chapters have no such terms and show no section.
- **Mobile nav:** below 1024px it takes a second row (about 45px) under the header. It scrolls away with the page, unlike the sticky header.
- **A Philosophy of Software Design (`aposd`):** all 21 chapters are written. It is based on the first edition (2018), and has no cover file on purpose: it uses the generated cover.
- **Building Microservices (`microservices`):** chapters 1–4 (Part I) are written; 5–16 are listed as "coming soon". It is based on the second edition (2021) and, like `aposd`, uses the generated cover. The architecture path should gain chapters from Part II once they are written.

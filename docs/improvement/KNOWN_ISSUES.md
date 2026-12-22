# Known issues and open decisions

## Needs the owner's decision
1. **Publisher covers.** `public/covers/*.webp`, and the share image `public/og.png`, use the publishers' cover art. This is common for identifying a book, but it is not licensed. Keep, replace with the generated `CoverArt`, or keep only on book pages?
2. **Contact or error-report channel.** The about page has no way to report a mistake. A public GitHub issues link or an email would identify the owner, so it was left out.
3. **Push.** Phase 1 and the two earlier commits (link previews, hero copy) are committed locally only. rdme.ir shows none of it until `main` is pushed.

## Limitations (not bugs)
- **Graph demos on phones:** they scroll horizontally (`min-w-[480px]` inside `overflow-x: auto`), in chapters and on `/lab`. This is existing behaviour.
- **Unused demo:** `InferenceLatencyDemo` is registered but used in no chapter, so it is not on `/lab` either. It would fit AI Engineering ch09 (TTFT/TPOT).
- **Search results:** search finds books only through their chapters (book titles are in each chapter's search data). Authors are not searchable, and there is no separate "book" result.
- **Metadata:** `book.json` has no publisher, source URL or review date, so the credibility block in the brief can only show title, author, year and edition.
- **No reading paths or category filters:** with 6 books, one suggested order is all the content supports. Filters would be near-empty.
- **Mobile nav:** below 1024px it takes a second row (about 45px) under the header. It scrolls away with the page, unlike the sticky header.

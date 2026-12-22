# Known issues and open decisions

## Needs the owner's decision
1. **Publisher covers.** `public/covers/*.webp`, and the share image `public/og.png`, use the publishers' cover art. This is common for identifying a book, but it is not licensed. Keep, replace with the generated `CoverArt`, or keep only on book pages?
2. **Contact or error-report channel.** The about page has no way to report a mistake. A public GitHub issues link or an email would identify the owner, so it was left out.
3. **Push.** Phase 1 is live on rdme.ir. Phase 2 is committed locally only until `main` is pushed.

## Limitations (not bugs)
- **Graph demos on phones:** they scroll horizontally (`min-w-[480px]` inside `overflow-x: auto`), in chapters and on `/lab`. This is existing behaviour.
- **Metadata:** `book.json` has no publisher, source URL or review date, so the credibility block in the brief can only show title, author, year and edition.
- **No reading paths yet:** they need chapter-level prerequisites agreed with the owner (phase 2, item 4). There are no category filters: with 6 books they would be near-empty.
- **Mobile nav:** below 1024px it takes a second row (about 45px) under the header. It scrolls away with the page, unlike the sticky header.

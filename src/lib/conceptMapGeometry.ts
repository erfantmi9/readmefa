/**
 * Concept map geometry shared by the build-time layout (conceptMap.ts) and the drawing (ConceptMapView.tsx):
 * the layout keeps these boxes from overlapping, so both sides must agree on sizes and offsets.
 */
export const BOOK_R = 30;
export const TERM_FONT = 12;

export const termRadius = (links: number) => 4 + links * 1.6;

/** A term's label sits to the left of its dot (RTL text, anchored at its right edge). */
export const labelX = (x: number, links: number) => x - termRadius(links) - 4;

/** The book title goes above the book on the top row of the ring and below it elsewhere. */
export const bookLabelY = (y: number, height: number) => (y < height / 3 ? y - 42 : y + 52);

// Text widths can't be measured at build time, so estimate on the safe side: Vazirmatn averages ~6px per
// character at 12px (measured in the browser), labels grow to 14px bold when highlighted.
const TERM_CHAR = 7;
const BOOK_CHAR = 9.5;

type Box = { x1: number; x2: number; y1: number; y2: number };

/** Dot plus label, padded. */
export function termBox(x: number, y: number, links: number, label: string): Box {
  const r = termRadius(links);
  return { x1: labelX(x, links) - label.length * TERM_CHAR - 3, x2: x + r + 3, y1: y - 12, y2: y + 12 };
}

/** The book's circle and its title. */
export function bookBoxes(x: number, y: number, height: number, title: string): Box[] {
  const ly = bookLabelY(y, height);
  const half = (title.length * BOOK_CHAR) / 2 + 4;
  return [
    { x1: x - BOOK_R - 6, x2: x + BOOK_R + 6, y1: y - BOOK_R - 6, y2: y + BOOK_R + 6 },
    { x1: x - half, x2: x + half, y1: ly - 18, y2: ly + 6 },
  ];
}

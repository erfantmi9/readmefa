import { getIndex } from "@/lib/books";

// Emitted once at build time as /search-index.json; the search palette loads it on first open
// instead of every page carrying the whole index in its HTML and RSC payload.
export const dynamic = "force-static";

export function GET() {
  return Response.json(getIndex());
}

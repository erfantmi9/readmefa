import { getSearchSections } from "@/lib/searchText";

// Emitted once at build time as /search-text.json: the full text of every chapter, split by section.
// The search palette fetches it the first time it opens; pages never carry it.
export const dynamic = "force-static";

export async function GET() {
  return Response.json(await getSearchSections());
}

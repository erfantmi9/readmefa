import { getAllCards } from "@/lib/cards";

// Emitted once at build time as /review-cards.json; the review page and the header badge fetch it on demand.
export const dynamic = "force-static";

export async function GET() {
  return Response.json(await getAllCards());
}

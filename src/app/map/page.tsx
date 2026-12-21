import type { Metadata } from "next";
import { getConceptMap } from "@/lib/conceptMap";
import { fa } from "@/lib/books";
import { ConceptMapView } from "@/components/ConceptMapView";

export const metadata: Metadata = {
  title: "نقشه‌ی مفهومی",
  description: "مفهوم‌هایی که کتاب‌ها را به هم وصل می‌کنند: هر اصطلاح کجا معرفی شده و کدام کتاب‌های دیگر به آن برمی‌گردند",
};

export default async function MapPage() {
  const map = await getConceptMap();
  const shared = map.terms.filter((t) => new Set(t.links.filter((l) => l.kind === "intro").map((l) => l.book)).size >= 2).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <header className="mb-6 max-w-3xl">
        <h1 className="mb-2 text-4xl font-black">نقشه‌ی مفهومی</h1>
        <p className="leading-8 text-muted">
          {fa(map.terms.length)} مفهوم که بیش از یک کتاب را به هم وصل می‌کنند. {fa(shared)} تا از آن‌ها در چند کتاب جداگانه معرفی شده‌اند و بقیه در یک کتاب معرفی شده و کتاب‌های دیگر به آن‌ها برمی‌گردند.
          روی یک مفهوم بزن تا ببینی کجا آمده، یا روی یک کتاب تا مفهوم‌هایش پررنگ شوند.
        </p>
      </header>
      <ConceptMapView map={map} />
    </div>
  );
}

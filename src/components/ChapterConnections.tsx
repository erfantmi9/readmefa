import Link from "next/link";
import { getConceptMap } from "@/lib/conceptMap";
import { getBooks } from "@/lib/books";

const MAX = 6;

/**
 * "These ideas elsewhere in the library": the concept-map terms that this chapter introduces or mentions,
 * each with the other books (and sections) where the same idea appears. Built from the existing concept map,
 * so no second source of relationships to keep in sync.
 */
export async function ChapterConnections({ slug, chapter }: { slug: string; chapter: string }) {
  const map = await getConceptMap();
  const titles = new Map(getBooks().map((b) => [b.slug, { titleFa: b.titleFa, color: b.color }]));
  const terms = map.terms
    .filter((t) => t.links.some((l) => l.book === slug && l.f === chapter))
    .map((t) => ({ t, others: t.links.filter((l) => l.book !== slug) }))
    .filter((x) => x.others.length > 0)
    .sort((a, b) => b.others.length - a.others.length || a.t.en.localeCompare(b.t.en))
    .slice(0, MAX);
  if (!terms.length) return null;

  return (
    <section className="mt-16 rounded-2xl border border-line p-5 sm:p-6" aria-labelledby="connections-title">
      <h2 id="connections-title" className="mb-1 text-lg font-extrabold">این مفهوم‌ها در کتاب‌های دیگر</h2>
      <p className="mb-5 text-sm leading-7 text-muted">همین ایده‌ها از زاویه‌ی کتاب‌های دیگر قفسه؛ هر پیوند مستقیم به همان بخش می‌رود.</p>
      <ul className="space-y-4">
        {terms.map(({ t, others }) => (
          <li key={t.key}>
            <div className="mb-1.5">
              <span className="font-bold">{t.fa}</span>
              {t.en.toLowerCase() !== t.fa.toLowerCase() && <span className="mr-2 font-mono text-xs text-muted" dir="ltr">{t.en}</span>}
            </div>
            <div className="flex flex-wrap gap-2">
              {others.map((l) => {
                const b = titles.get(l.book);
                const href = `/books/${l.book}${l.f === "overview" ? "" : `/${l.f}`}${l.id ? `#${l.id}` : ""}`;
                return (
                  <Link
                    key={`${l.book}-${l.f}-${l.id}`}
                    href={href}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs text-muted transition hover:border-ink/30 hover:text-ink"
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: b?.color }} aria-hidden />
                    <span className="truncate">
                      {b?.titleFa}
                      {l.label ? ` · ${l.label}` : ""}
                    </span>
                  </Link>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      <Link href="/map" className="mt-5 inline-block text-sm font-bold text-accent hover:underline">نقشه‌ی مفهومی کامل ←</Link>
    </section>
  );
}

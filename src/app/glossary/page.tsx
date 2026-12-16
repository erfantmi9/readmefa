import Link from "next/link";
import type { Metadata } from "next";
import { getGlossary } from "@/lib/glossary";
import { getBooks, fa } from "@/lib/books";
import { fold } from "@/lib/search";
import { GlossaryFilter } from "@/components/GlossaryFilter";

export const metadata: Metadata = {
  title: "واژه‌نامه",
  description: "اصطلاحات فنی همه‌ی کتاب‌ها، انگلیسی و فارسی، با جمله‌ای که در آن معرفی شده‌اند",
};

export default async function GlossaryPage() {
  const terms = await getGlossary();
  const books = getBooks();
  const bookOf = new Map(books.map((b) => [b.slug, b]));
  const chapterLabel = (s: string, f: string) => {
    const b = bookOf.get(s);
    if (!b) return s;
    if (f === "overview") return `${b.titleFa} · معرفی`;
    const c = b.chapters.find((x) => x.file === f);
    return `${b.titleFa} · فصل ${fa(c?.n ?? 0)}`;
  };
  const href = (s: string, f: string, id: string) => `/books/${s}${f === "overview" ? "" : `/${f}`}${id ? `#${id}` : ""}`;

  const letterOf = (en: string) => (/^[a-z]/i.test(en) ? en[0].toUpperCase() : "#");
  const groups = new Map<string, typeof terms>();
  for (const t of terms) groups.set(letterOf(t.en), [...(groups.get(letterOf(t.en)) ?? []), t]);
  const letters = [...groups.keys()].sort((a, b) => (a === "#" ? 1 : b === "#" ? -1 : a.localeCompare(b)));
  const usedBooks = books.filter((b) => terms.some((t) => t.uses.some((u) => u.s === b.slug)));
  const mixed = terms.filter((t) => t.fa.length > 1).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-8">
        <h1 className="mb-2 text-4xl font-black">واژه‌نامه</h1>
        <p className="max-w-2xl leading-8 text-muted">
          {fa(terms.length)} اصطلاح فنی از {fa(usedBooks.length)} کتاب، با معادل فارسی و جمله‌ای که هر کدام اولین بار در آن معرفی شده‌اند. روی نام فصل بزن تا به همان بخش بروی.
        </p>
      </header>

      <GlossaryFilter books={usedBooks.map((b) => ({ slug: b.slug, titleFa: b.titleFa, color: b.color }))} mixed={mixed} total={terms.length} />

      <nav className="sticky top-16 z-20 -mx-4 mb-8 flex flex-wrap gap-1 border-b border-line bg-bg/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6" dir="ltr" aria-label="حروف">
        {letters.map((l) => (
          <a key={l} href={`#letter-${l}`} data-letter-link={l} className="grid h-8 min-w-8 place-items-center rounded-lg font-mono text-sm font-bold text-muted hover:bg-surface-2 hover:text-accent">
            {l}
          </a>
        ))}
      </nav>

      <div id="glossary-list">
        {letters.map((l) => (
          <section key={l} id={`letter-${l}`} data-letter={l} className="mb-10 scroll-mt-32">
            <h2 className="mb-3 font-mono text-3xl font-black text-accent" dir="ltr" style={{ textAlign: "right" }}>{l}</h2>
            <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
              {groups.get(l)!.map((t) => {
                const slugs = [...new Set(t.uses.map((u) => u.s))];
                return (
                  <article
                    key={t.en}
                    data-g={fold(`${t.en} ${t.fa.map((x) => x.text).join(" ")}`)}
                    data-b={slugs.join(" ")}
                    data-mixed={t.fa.length > 1 ? "1" : undefined}
                    className="px-5 py-4"
                  >
                    <div className="mb-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-lg font-extrabold">{t.fa[0].text}</h3>
                      <span className="font-mono text-sm font-bold text-muted" dir="ltr">{t.en}</span>
                      {t.fa.length > 1 && (
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-400" title="این اصطلاح در جاهای مختلف با معادل‌های متفاوت آمده">
                          {fa(t.fa.length)} معادل
                        </span>
                      )}
                      <span className="ms-auto flex gap-1">
                        {slugs.map((s) => (
                          <span key={s} className="h-2 w-2 rounded-full" style={{ background: bookOf.get(s)?.color }} title={bookOf.get(s)?.titleFa} />
                        ))}
                      </span>
                    </div>
                    {t.fa.length > 1 && <div className="mb-2 text-sm text-muted">همچنین: {t.fa.slice(1).map((x) => x.text).join("، ")}</div>}
                    <ul className="space-y-2">
                      {t.uses.slice(0, 3).map((u, i) => (
                        <li key={i} className="text-[0.95rem] leading-8">
                          <span className="text-ink/85">{u.ctx}</span>{" "}
                          <Link href={href(u.s, u.f, u.id)} className="whitespace-nowrap text-xs font-bold text-accent hover:underline">
                            {chapterLabel(u.s, u.f)} ←
                          </Link>
                        </li>
                      ))}
                    </ul>
                    {t.uses.length > 3 && (
                      <details className="mt-2 text-sm">
                        <summary className="cursor-pointer text-muted hover:text-ink">{fa(t.uses.length - 3)} جای دیگر</summary>
                        <ul className="mt-2 space-y-2">
                          {t.uses.slice(3).map((u, i) => (
                            <li key={i} className="leading-8">
                              {u.ctx}{" "}
                              <Link href={href(u.s, u.f, u.id)} className="whitespace-nowrap text-xs font-bold text-accent hover:underline">{chapterLabel(u.s, u.f)} ←</Link>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <p id="glossary-empty" hidden className="py-16 text-center text-muted">اصطلاحی پیدا نشد.</p>
    </div>
  );
}

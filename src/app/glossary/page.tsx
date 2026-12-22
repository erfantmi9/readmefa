import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { getGlossary } from "@/lib/glossary";
import { getBooks, fa } from "@/lib/books";
import { GlossaryView } from "@/components/GlossaryView";

export const metadata: Metadata = pageMeta({
  title: "واژه‌نامه",
  description: "اصطلاحات فنی همه‌ی کتاب‌ها، انگلیسی و فارسی، با جمله‌ای که در آن معرفی شده‌اند",
  path: "/glossary",
});

export default async function GlossaryPage() {
  // only the counts are rendered here; the list itself is built in the browser from /glossary.json
  const terms = await getGlossary();
  const usedBooks = getBooks().filter((b) => terms.some((t) => t.uses.some((u) => u.s === b.slug)));

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-8">
        <h1 className="mb-2 text-4xl font-black">واژه‌نامه</h1>
        <p className="max-w-2xl leading-8 text-muted">
          {fa(terms.length)} اصطلاح فنی از {fa(usedBooks.length)} کتاب، با معادل فارسی و جمله‌ای که هر کدام اولین بار در آن معرفی شده‌اند. روی نام فصل بزن تا به همان بخش بروی.
        </p>
        <Link href="/map" className="mt-3 inline-block text-sm font-bold text-accent hover:underline">مفهوم‌هایی که کتاب‌ها را به هم وصل می‌کنند، روی نقشه ←</Link>
      </header>

      <GlossaryView books={usedBooks.map((b) => ({ slug: b.slug, titleFa: b.titleFa, color: b.color }))} />
    </div>
  );
}

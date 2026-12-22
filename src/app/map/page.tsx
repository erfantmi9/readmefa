import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getConceptMap } from "@/lib/conceptMap";
import { fa } from "@/lib/books";
import { ConceptExplorer } from "@/components/ConceptExplorer";

export const metadata: Metadata = pageMeta({
  title: "نقشه‌ی مفهومی",
  description: "مفهوم‌هایی که کتاب‌ها را به هم وصل می‌کنند: هر اصطلاح کجا معرفی شده و کدام کتاب‌های دیگر به آن برمی‌گردند",
  path: "/map",
});

export default async function MapPage() {
  const map = await getConceptMap();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <header className="mb-10 max-w-3xl">
        <h1 className="mb-3 text-4xl font-black">نقشه‌ی مفهومی</h1>
        <p className="text-lg leading-8 text-muted">
          خیلی از مفهوم‌ها فقط مال یک کتاب نیستند: ایندکس معکوس را Grokking ساده توضیح می‌دهد و DDIA نشان می‌دهد موتور جستجو با آن چه می‌کند.
          این صفحه {fa(map.terms.length)} مفهوم از این دست را نشان می‌دهد که کتاب‌ها را به هم وصل می‌کنند، تا هر کدام را از ساده به عمیق دنبال کنی.
        </p>
      </header>
      <ConceptExplorer map={map} />
    </div>
  );
}

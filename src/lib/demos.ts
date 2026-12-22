import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getBooks, hasContent } from "./books";

/** What each interactive demo teaches. Only demos that appear in a written chapter are shown anywhere. */
const DEMOS: Record<string, { title: string; teaches: string }> = {
  BigORace: { title: "مسابقه‌ی Big O", teaches: "رشد زمان اجرای الگوریتم‌های ثابت، لگاریتمی، خطی و درجه‌دو را کنار هم می‌بینی و حس می‌کنی چرا پیچیدگی مهم است." },
  BinarySearchDemo: { title: "جست‌وجوی دودویی", teaches: "قدم‌به‌قدم نیمی از فهرست را کنار می‌گذاری و می‌بینی چرا تعداد حدس‌ها لگاریتمی است، نه خطی." },
  SortingDemo: { title: "مرتب‌سازی انتخابی و سریع", teaches: "مقایسه‌ها و جابه‌جایی‌ها را مرحله‌به‌مرحله دنبال می‌کنی و می‌بینی چرا مرتب‌سازی سریع با داده‌ی بزرگ این‌قدر جلو می‌افتد." },
  CallStackDemo: { title: "پشته‌ی فراخوانی", teaches: "هر فراخوانی بازگشتی را که روی پشته می‌رود و برمی‌گردد تماشا می‌کنی." },
  HashTableDemo: { title: "جدول هش", teaches: "کلید اضافه می‌کنی و برخورد، ضریب بار و بزرگ شدن جدول را می‌بینی." },
  BSTDemo: { title: "درخت جست‌وجوی دودویی", teaches: "مقدار درج و جست‌وجو می‌کنی و می‌بینی ترتیب درج چطور شکل و ارتفاع درخت را عوض می‌کند." },
  GraphSearchDemo: { title: "BFS و دایکسترا", teaches: "پیمایش گراف را لایه‌به‌لایه یا بر اساس کوتاه‌ترین فاصله، قدم‌به‌قدم اجرا می‌کنی." },
  KnapsackDemo: { title: "کوله‌پشتی با برنامه‌نویسی پویا", teaches: "جدول DP را خانه‌به‌خانه پر می‌کنی و می‌بینی هر خانه از کدام زیرمسئله‌ها ساخته می‌شود." },
  KNNDemo: { title: "k-نزدیک‌ترین همسایه", teaches: "نقطه‌ی جدید می‌گذاری، k را عوض می‌کنی و می‌بینی برچسب با رأی همسایه‌ها چطور تعیین می‌شود." },
  PercentilesDemo: { title: "پرسنتایل‌های تأخیر", teaches: "توزیع زمان پاسخ را تغییر می‌دهی و می‌بینی چرا p99 حرفی می‌زند که میانگین نمی‌زند." },
  LSMTreeDemo: { title: "درخت LSM", teaches: "نوشتن در memtable، flush به SSTable و ادغام فایل‌ها را مرحله‌به‌مرحله می‌بینی." },
  ReplicationDemo: { title: "رونویسی Leader/Follower", teaches: "روی Leader می‌نویسی، از Followerها می‌خوانی و تأخیر رونویسی و خواندن کهنه را می‌بینی." },
  ShardingDemo: { title: "شاردینگ", teaches: "کلیدها را بین گره‌ها پخش می‌کنی و اثر روش تقسیم و اضافه کردن گره را می‌بینی." },
  IsolationDemo: { title: "سطوح جداسازی تراکنش", teaches: "دو تراکنش هم‌زمان را جلو می‌بری و ناهنجاری‌هایی مثل خواندن کهنه و به‌روزرسانی گم‌شده را می‌بینی." },
  TestPyramid: { title: "هرم تست", teaches: "لایه‌های تست واحد، یکپارچگی و سرتاسری را از نظر سرعت، هزینه و اطمینان مقایسه می‌کنی." },
  CareerLadder: { title: "نردبان شغلی", teaches: "سطح‌های مهندسی و تفاوت انتظارات هر سطح را مرور می‌کنی." },
  PromptBuilder: { title: "ساختن پرامپت", teaches: "اجزای یک پرامپت خوب را اضافه و حذف می‌کنی و اثرشان را روی نتیجه می‌بینی." },
  SeventyPercentDemo: { title: "مسئله‌ی ۷۰ درصد", teaches: "می‌بینی چرا ابزارهای AI سریع ۷۰ درصد راه را می‌روند و ۳۰ درصد آخر هنوز کار مهندس است." },
  SamplingDemo: { title: "نمونه‌برداری توکن", teaches: "دما را تغییر می‌دهی و می‌بینی توزیع احتمال توکن بعدی چطور تیزتر یا پهن‌تر می‌شود." },
  RAGDemo: { title: "بازیابی در RAG", teaches: "پرسش می‌نویسی و مراحل بازیابی، انتخاب top-k و ساخت پرامپت را قدم‌به‌قدم می‌بینی." },
  InferenceLatencyDemo: { title: "تأخیر و توان استنتاج", teaches: "طول ورودی و خروجی، TTFT، TPOT و اندازه‌ی batch را عوض می‌کنی و بده‌بستان سرعت هر کاربر و توان کل سرور را می‌بینی." },
};

export type DemoUse = { name: string; props: Record<string, string>; title: string; teaches: string; book: string; bookSlug: string; chapter: string; chapterTitle: string; n: number };

/** Every demo placed in a written chapter, in reading order. Found by scanning the MDX, so it never drifts from the content. */
export function getDemoUses(): DemoUse[] {
  const uses: DemoUse[] = [];
  const seen = new Set<string>();
  for (const book of getBooks()) {
    for (const c of book.chapters) {
      if (!hasContent(book.slug, c.file)) continue;
      const mdx = readFileSync(join(process.cwd(), "content", "books", book.slug, `${c.file}.mdx`), "utf8");
      for (const m of mdx.matchAll(/<([A-Z][A-Za-z]+)((?:\s+[a-zA-Z]+="[^"]*")*)\s*\/?>/g)) {
        const name = m[1];
        const props = Object.fromEntries([...m[2].matchAll(/([a-zA-Z]+)="([^"]*)"/g)].map((a) => [a[1], a[2]]));
        const demo = DEMOS[name];
        const key = `${name}:${book.slug}:${c.file}`;
        if (!demo || seen.has(key)) continue;
        seen.add(key);
        uses.push({ name, props, ...demo, book: book.titleFa, bookSlug: book.slug, chapter: c.file, chapterTitle: c.titleFa, n: c.n });
      }
    }
  }
  return uses;
}

/** Distinct demos used in the content. */
export function countDemos() {
  return new Set(getDemoUses().map((d) => d.name)).size;
}

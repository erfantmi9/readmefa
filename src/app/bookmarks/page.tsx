import type { Metadata } from "next";
import { getIndex } from "@/lib/books";
import { pageMeta } from "@/lib/seo";
import { BookmarksView } from "@/components/Bookmarks";

export const metadata: Metadata = pageMeta({
  title: "نشانک‌ها",
  description: "بخش‌هایی از فصل‌ها که برای برگشتن نشان کرده‌ای",
  path: "/bookmarks",
});

export default function BookmarksPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="mb-2 text-4xl font-black">نشانک‌ها</h1>
        <p className="leading-8 text-muted">
          بخش‌هایی که برای برگشتن نشان کرده‌ای. فقط در همین مرورگر ذخیره می‌شوند و در فایل پشتیبان صفحه‌ی مرور هم هستند.
        </p>
      </div>
      <BookmarksView index={getIndex()} />
    </div>
  );
}

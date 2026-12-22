import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ReviewSession } from "@/components/review/ReviewSession";

export const metadata: Metadata = pageMeta({
  title: "مرور امروز",
  description: "مرور فاصله‌دار فلش‌کارت‌های فصل‌هایی که خوانده‌ای",
  path: "/review",
});

export default function ReviewPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="mb-2 text-4xl font-black">مرور امروز</h1>
        <p className="leading-8 text-muted">فلش‌کارت‌های فصل‌هایی که خوانده‌ای، درست وقتی که در آستانه‌ی فراموش شدن‌اند.</p>
      </div>
      <ReviewSession />
    </div>
  );
}

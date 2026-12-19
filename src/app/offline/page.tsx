import type { Metadata } from "next";
import { OfflineLibrary } from "@/components/pwa/OfflineLibrary";

export const metadata: Metadata = {
  title: "آفلاین",
  description: "صفحه‌هایی که برای خواندن بدون اینترنت ذخیره شده‌اند",
};

/** Served by the service worker when a page is opened offline and isn't in the cache. */
export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="mb-2 text-4xl font-black">به اینترنت وصل نیستی</h1>
        <p className="leading-8 text-muted">این صفحه هنوز ذخیره نشده. صفحه‌هایی که بدون اینترنت در دسترس‌اند:</p>
      </div>
      <OfflineLibrary />
    </div>
  );
}

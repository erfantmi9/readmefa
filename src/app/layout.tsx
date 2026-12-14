import type { Metadata } from "next";
import { Vazirmatn, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CommandPalette, SearchButton } from "@/components/CommandPalette";
import { LogoMark } from "@/components/Icons";
import { getIndex } from "@/lib/books";
import "./globals.css";

const vazir = Vazirmatn({
  variable: "--font-vazir",
  subsets: ["arabic", "latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Readme.fa · کتاب‌های مهندسی نرم‌افزار به فارسی", template: "%s · Readme.fa" },
  description: "توضیح فارسی و تعاملی کتاب‌های مهندسی نرم‌افزار",
};

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  const index = getIndex();
  return (
    <html lang="fa" dir="rtl" className={`${vazir.variable} ${mono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/75 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5" aria-label="Readme.fa، صفحه‌ی اصلی">
              <LogoMark className="h-8 w-8" />
              <span dir="ltr" className="font-mono text-lg font-bold tracking-tight">
                Readme<span className="text-accent">.fa</span>
              </span>
            </Link>
            <div className="mr-auto flex items-center gap-2">
              <SearchButton />
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-16 border-t border-line">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted sm:px-6">
            <div className="flex items-center gap-2">
              <LogoMark className="h-5 w-5" />
              خلاصه و توضیح آموزشی به زبان فارسی · برای مطالعه‌ی شخصی
            </div>
            <Link href="/playground" className="hover:text-ink">آزمایشگاه دموها ←</Link>
          </div>
        </footer>
        <CommandPalette index={index} />
      </body>
    </html>
  );
}

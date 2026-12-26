import type { Metadata, Viewport } from "next";
import { Vazirmatn, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CommandPalette, SearchButton } from "@/components/CommandPalette";
import { LogoMark } from "@/components/Icons";
import { BookmarksLink } from "@/components/Bookmarks";
import { ReviewBadge } from "@/components/review/ReviewBadge";
import { MotionProvider } from "@/components/MotionProvider";
import { Pwa } from "@/components/pwa/Pwa";
import { pageMeta, SITE_URL } from "@/lib/seo";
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

const SITE_TITLE = "Readme.fa · کتاب‌های مهندسی نرم‌افزار به فارسی";
const home = pageMeta({ description: "توضیح فارسی و تعاملی کتاب‌های مهندسی نرم‌افزار، با نمودار، تمرین و مرور فاصله‌دار", path: "/" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...home,
  title: { default: SITE_TITLE, template: "%s · Readme.fa" },
  openGraph: { ...home.openGraph, title: SITE_TITLE },
  icons: { apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Readme.fa", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5efe4" },
    { media: "(prefers-color-scheme: dark)", color: "#100f0d" },
  ],
};

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth" className={`${vazir.variable} ${mono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <MotionProvider>
        <a href="#main" className="skip-link">پرش به محتوای اصلی</a>
        <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/75 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5" aria-label="Readme.fa، صفحه‌ی اصلی">
              <LogoMark className="h-8 w-8" />
              <span dir="ltr" className="font-mono text-lg font-bold tracking-tight">
                Readme<span className="text-accent">.fa</span>
              </span>
            </Link>
            <SiteNav className="hidden lg:block" />
            <div className="mr-auto flex items-center gap-2">
              <SearchButton />
              <BookmarksLink />
              <ReviewBadge />
              <ThemeToggle />
            </div>
          </div>
        </header>
        <SiteNav className="nav-scroll border-b border-line/70 px-2 py-2 sm:px-4 lg:hidden" />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
        <footer className="mt-16 border-t border-line">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted sm:px-6">
            <div className="flex items-center gap-2">
              <LogoMark className="h-5 w-5" />
              توضیح آموزشی فارسی کتاب‌های مهندسی نرم‌افزار · ترجمه نیست
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/review" className="hover:text-ink">مرور امروز</Link>
              <Link href="/bookmarks" className="hover:text-ink">نشانک‌ها</Link>
              <Link href="/glossary" className="hover:text-ink">واژه‌نامه</Link>
              <Link href="/map" className="hover:text-ink">نقشه‌ی مفهومی</Link>
              <Link href="/lab" className="hover:text-ink">آزمایشگاه</Link>
              <Link href="/about" className="hover:text-ink">درباره</Link>
            </div>
          </div>
        </footer>
        <CommandPalette />
        <Pwa />
        </MotionProvider>
      </body>
    </html>
  );
}

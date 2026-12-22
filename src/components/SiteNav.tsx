"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS: { href: string; label: string; short?: string; match: (p: string) => boolean }[] = [
  { href: "/#books", label: "کتابخانه", match: (p) => p === "/" || p.startsWith("/books") },
  { href: "/paths", label: "مسیرها", match: (p) => p.startsWith("/paths") },
  { href: "/lab", label: "آزمایشگاه", match: (p) => p.startsWith("/lab") },
  { href: "/glossary", label: "واژه‌نامه", match: (p) => p.startsWith("/glossary") },
  { href: "/map", label: "نقشه‌ی مفهومی", short: "نقشه", match: (p) => p.startsWith("/map") },
  { href: "/about", label: "درباره", match: (p) => p.startsWith("/about") },
];

/** Main sections of the site. Inline in the header on wide screens, a scrollable row under it on phones. */
export function SiteNav({ className = "" }: { className?: string }) {
  const path = usePathname() ?? "/";
  return (
    <nav aria-label="بخش‌های سایت" className={className}>
      <ul className="flex items-center gap-0.5 whitespace-nowrap sm:gap-1">
        {LINKS.map((l) => {
          const active = l.match(path);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-full px-2 py-1.5 text-sm transition sm:px-3 ${
                  active ? "bg-accent-soft font-bold text-accent" : "text-muted hover:bg-surface-2 hover:text-ink"
                }`}
              >
                {l.short ? (
                  <>
                    <span className="sm:hidden">{l.short}</span>
                    <span className="hidden sm:inline">{l.label}</span>
                  </>
                ) : (
                  l.label
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

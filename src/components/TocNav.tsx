"use client";

import { useEffect, useState } from "react";

type Item = { depth: 2 | 3; text: string; id: string };

export function TocNav({ items }: { items: Item[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, [items]);

  if (!items.length) return null;
  return (
    <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">
      <div className="mb-3 text-xs font-bold text-muted">در این فصل</div>
      <nav className="space-y-1 border-r border-line">
        {items.map((i) => (
          <a
            key={i.id}
            href={`#${i.id}`}
            className={`-mr-px block border-r-2 py-1 text-[13px] leading-6 transition ${i.depth === 3 ? "pr-6" : "pr-3"} ${
              active === i.id ? "border-accent font-bold text-accent" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {i.text}
          </a>
        ))}
      </nav>
    </div>
  );
}

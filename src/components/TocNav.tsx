"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";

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
            className={`relative block py-1 text-[13px] leading-6 transition-colors ${i.depth === 3 ? "pr-6" : "pr-3"} ${
              active === i.id ? "font-bold text-accent" : "text-muted hover:text-ink"
            }`}
          >
            {/* one indicator that slides between sections instead of each link toggling its own border */}
            {active === i.id && (
              <motion.span layoutId="toc-indicator" className="absolute -right-px top-1 bottom-1 w-0.5 rounded-full bg-accent" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
            )}
            {i.text}
          </a>
        ))}
      </nav>
    </div>
  );
}

import type { ReactNode } from "react";
import { IconAlert, IconBolt, IconBulb, IconInfo, IconPuzzle } from "@/components/Icons";

const calloutStyles = {
  note: { Icon: IconInfo, label: "نکته", ring: "#3b82f6" },
  tip: { Icon: IconBulb, label: "پیشنهاد", ring: "#10b981" },
  warning: { Icon: IconAlert, label: "هشدار", ring: "#f59e0b" },
  important: { Icon: IconBolt, label: "مهم", ring: "#ef4444" },
} as const;

export function Callout({
  type = "note",
  title,
  children,
}: {
  type?: keyof typeof calloutStyles;
  title?: string;
  children: ReactNode;
}) {
  const s = calloutStyles[type] ?? calloutStyles.note;
  return (
    <div
      className="not-prose my-7 flex gap-4 rounded-2xl rounded-r-md border-r-4 p-5"
      style={{
        borderColor: s.ring,
        background: `color-mix(in oklab, ${s.ring} 8%, var(--surface))`,
      }}
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white shadow-md" style={{ background: s.ring, boxShadow: `0 6px 16px -6px ${s.ring}` }}>
        <s.Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 font-extrabold" style={{ color: s.ring }}>{title ?? s.label}</div>
        <div className="prose-fa text-[0.98rem] [&>*+*]:mt-3">{children}</div>
      </div>
    </div>
  );
}

export function KeyIdea({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="not-prose relative my-8 overflow-hidden rounded-2xl border border-accent/30 bg-accent-soft p-6">
      <div className="absolute -left-6 -top-6 h-24 w-24 rounded-full bg-accent/15 blur-xl" />
      <div className="relative mb-2 flex items-center gap-2 text-accent">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
        </svg>
        <span className="text-sm font-bold">ایده‌ی کلیدی</span>
      </div>
      {title && <div className="relative mb-2 text-xl font-extrabold">{title}</div>}
      <div className="prose-fa relative [&>*+*]:mt-3">{children}</div>
    </div>
  );
}

export function Analogy({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="not-prose relative my-7 flex gap-4 overflow-hidden rounded-2xl border border-dashed border-line bg-surface p-5">
      <div className="grid h-11 w-11 shrink-0 rotate-[-6deg] place-items-center rounded-xl bg-ink text-bg shadow-md"><IconPuzzle className="h-6 w-6" /></div>
      <div className="min-w-0">
        <div className="mb-1 text-sm font-bold text-muted">تشبیه{title ? `: ${title}` : ""}</div>
        <div className="prose-fa text-[0.98rem] [&>*+*]:mt-3">{children}</div>
      </div>
    </div>
  );
}

export function Example({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="not-prose my-6 rounded-2xl border border-line bg-surface">
      <div className="flex items-center gap-2 border-b border-line px-5 py-3 text-sm font-bold">
        <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">مثال</span>
        {title}
      </div>
      <div className="prose-fa p-5 text-[0.98rem] [&>*+*]:mt-3">{children}</div>
    </div>
  );
}

export function Term({ en, children }: { en: string; children: ReactNode }) {
  return (
    <span className="font-semibold">
      <span className="border-b border-dotted border-accent">{children}</span>
      <span className="mx-1 whitespace-nowrap font-mono text-[0.7em] font-normal text-muted" dir="ltr">
        ({en})
      </span>
    </span>
  );
}

export function Table({ headers, rows, caption }: { headers: string[]; rows: ReactNode[][]; caption?: string }) {
  return (
    <figure className="not-prose my-6 overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="no-prose w-full border-collapse text-[0.95rem]">
        <thead>
          <tr className="bg-surface-2">
            {headers.map((h, i) => (
              <th key={i} className="px-4 py-3 text-start font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-line">
              {r.map((c, j) => (
                <td key={j} className={`px-4 py-3 align-top leading-7 ${j === 0 ? "font-semibold" : ""}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {caption && <figcaption className="border-t border-line px-4 py-2 text-xs text-muted">{caption}</figcaption>}
    </figure>
  );
}

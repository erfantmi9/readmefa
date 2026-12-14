"use client";

import type { ReactNode } from "react";

export function DemoFrame({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="not-prose my-10 overflow-hidden rounded-2xl border-2 border-accent/30 bg-surface shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-accent-soft px-5 py-3">
        <div className="flex items-center gap-2 font-extrabold">
          <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-bold text-white">دموی تعاملی</span>
          {title}
        </div>
        {hint && <div className="text-xs text-muted">{hint}</div>}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

export function Btn({
  children,
  onClick,
  variant = "default",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "default" | "primary" | "danger";
  disabled?: boolean;
}) {
  const cls =
    variant === "primary"
      ? "bg-accent text-white border-accent hover:opacity-90"
      : variant === "danger"
        ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/40 hover:bg-rose-500/20"
        : "bg-surface border-line hover:bg-surface-2";
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl border px-3.5 py-2 text-sm font-bold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${cls}`}
    >
      {children}
    </button>
  );
}

export function Seg<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-xl border border-line bg-surface-2 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-lg px-3 py-1.5 text-sm font-bold transition ${value === o.value ? "bg-surface text-accent shadow-sm" : "text-muted hover:text-ink"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function LogLine({ lines }: { lines: string[] }) {
  return (
    <div className="mt-4 max-h-36 overflow-y-auto rounded-xl bg-surface-2 p-3 text-sm leading-7">
      {lines.length === 0 ? (
        <div className="text-muted">رویدادها این‌جا نمایش داده می‌شوند…</div>
      ) : (
        lines.map((l, i) => (
          <div key={i} className={i === 0 ? "font-bold" : "text-muted"}>
            {l}
          </div>
        ))
      )}
    </div>
  );
}

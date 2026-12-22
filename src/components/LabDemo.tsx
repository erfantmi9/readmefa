"use client";

import { createElement, useState, type ComponentType } from "react";
import * as Lazy from "@/components/mdx/lazy";

const registry = Lazy as unknown as Record<string, ComponentType<Record<string, string>>>;

/** Runs a chapter's demo in place, with the same props the chapter uses. Nothing is downloaded until asked. */
export function LabDemo({ name, props, title }: { name: string; props: Record<string, string>; title: string }) {
  const [open, setOpen] = useState(false);
  const Demo = registry[name];
  if (!Demo) return null;
  return open ? (
    <div className="lab-demo prose-fa mt-4">{createElement(Demo, props)}</div>
  ) : (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-bold text-white transition hover:opacity-90"
      aria-label={`اجرای دموی ${title} همین‌جا`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
        <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
      </svg>
      همین‌جا اجرا کن
    </button>
  );
}

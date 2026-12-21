import type { ReactNode, Ref } from "react";

/**
 * Light chart pieces with no Recharts import: the palette, chart heights and the figure markup.
 * The lazy chart wrappers render ChartShell (with an empty plot area) until Recharts has loaded, and
 * charts.tsx renders the same shell around the real plot, so swapping one for the other shifts nothing.
 */
export const PALETTE = ["#0284c7", "#ea580c", "#059669", "#e11d48", "#ca8a04", "#0d9488", "#64748b", "#65a30d"];

export function barHeight(rows: number, series: number, horizontal: boolean) {
  return horizontal ? Math.max(220, rows * (44 + series * 10)) : 320;
}
export const LINE_HEIGHT = 320;
export const PIE_HEIGHT = 300;
export const RADAR_HEIGHT = 360;

export const FIGURE_CLASS = "not-prose my-8 rounded-2xl border border-line bg-surface p-5";

export function ChartShell({
  title,
  caption,
  height,
  children,
  ref,
}: {
  title?: string;
  caption?: string;
  height: number;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}) {
  return (
    <figure ref={ref} className={FIGURE_CLASS}>
      <ShellInner title={title} caption={caption} height={height}>
        {children ?? <div className="h-full rounded-xl bg-line/25 motion-safe:animate-pulse" aria-hidden />}
      </ShellInner>
    </figure>
  );
}

/** The figure's contents; charts.tsx wraps it in a motion.figure for the fade-in. */
export function ShellInner({ title, caption, height, children }: { title?: string; caption?: string; height: number; children: ReactNode }) {
  return (
    <>
      {title && <div className="mb-4 font-extrabold">{title}</div>}
      <div style={{ height }} dir="ltr">
        {children}
      </div>
      {caption && <figcaption className="mt-3 text-center text-xs text-muted">{caption}</figcaption>}
    </>
  );
}

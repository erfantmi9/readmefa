import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = (p: P) => ({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, ...p });

export const IconBook = (p: P) => (
  <svg {...base(p)}><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" /><path d="M12 6.5v13" /></svg>
);
export const IconClock = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
);
export const IconSearch = (p: P) => (
  <svg {...base(p)}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
);
export const IconArrow = (p: P) => (
  // points to reading direction (left in RTL)
  <svg {...base(p)}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
);
export const IconCheck = (p: P) => (
  <svg {...base(p)}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const IconInfo = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5M12 8h.01" /></svg>
);
export const IconBulb = (p: P) => (
  <svg {...base(p)}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z" /></svg>
);
export const IconAlert = (p: P) => (
  <svg {...base(p)}><path d="M12 4 2.8 19.5h18.4L12 4z" /><path d="M12 10v4M12 17h.01" /></svg>
);
export const IconBolt = (p: P) => (
  <svg {...base(p)}><path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3z" /></svg>
);
export const IconPuzzle = (p: P) => (
  <svg {...base(p)}><path d="M10 4a2 2 0 1 1 4 0v1.5h4.5V10H17a2 2 0 1 0 0 4h1.5v4.5H14V17a2 2 0 1 0-4 0v1.5H5.5V14H7a2 2 0 1 0 0-4H5.5V5.5H10V4z" /></svg>
);
export const IconLayers = (p: P) => (
  <svg {...base(p)}><path d="m12 3 9 5-9 5-9-5 9-5z" /><path d="m3 13 9 5 9-5" /></svg>
);
export const IconCalendar = (p: P) => (
  <svg {...base(p)}><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
);
export const IconPen = (p: P) => (
  <svg {...base(p)}><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="m13.5 6.5 4 4" /></svg>
);
export const IconTarget = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" /></svg>
);
export const IconBookmark = (p: P) => (
  <svg {...base(p)}><path d="M6.5 4h11v16L12 16l-5.5 4V4z" /></svg>
);
export const IconCards = (p: P) => (
  <svg {...base(p)}><rect x="3" y="7" width="13" height="13" rx="2.5" /><path d="M8 4h10.5A2.5 2.5 0 0 1 21 6.5V17" /></svg>
);

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect x="3" y="6" width="6" height="21" rx="1.5" fill="currentColor" opacity="0.9" />
      <rect x="11" y="3" width="6" height="24" rx="1.5" fill="var(--accent)" />
      <rect x="19.5" y="7" width="6" height="20" rx="1.5" fill="currentColor" opacity="0.55" transform="rotate(-12 22.5 17)" />
      <rect x="2" y="27.5" width="28" height="2" rx="1" fill="currentColor" />
    </svg>
  );
}

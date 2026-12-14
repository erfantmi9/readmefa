"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion } from "motion/react";

function isDark() {
  return document.documentElement.classList.contains("dark");
}

/** Mix two hex colors; t=0 → a, t=1 → b. */
function mix(a: string, b: string, t: number) {
  const p = (h: string) => {
    const x = h.replace("#", "");
    const f = x.length === 3 ? x.split("").map((c) => c + c).join("") : x;
    return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
  };
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

export function Mermaid({ chart, caption }: { chart: string; caption?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<"dark" | "light" | null>(null);
  const [zoom, setZoom] = useState(false);
  const [svg, setSvg] = useState("");

  useEffect(() => {
    const update = () => setTheme(isDark() ? "dark" : "light");
    update();
    window.addEventListener("themechange", update);
    return () => window.removeEventListener("themechange", update);
  }, []);

  useEffect(() => {
    if (!theme) return;
    let cancelled = false;
    (async () => {
      const mermaid = (await import("mermaid")).default;
      const dark = theme === "dark";
      const raw = ref.current ? getComputedStyle(ref.current).getPropertyValue("--accent").trim() : "";
      const accent = /^#[0-9a-f]{3,6}$/i.test(raw) ? raw : "#0d9488";
      const nodeBg = dark ? mix(accent, "#161920", 0.78) : mix(accent, "#ffffff", 0.88);
      const nodeBorder = dark ? mix(accent, "#161920", 0.3) : mix(accent, "#ffffff", 0.25);
      const altBg = dark ? "#232833" : "#f3f0ea";
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        fontFamily: "var(--font-vazir), Vazirmatn, sans-serif",
        themeVariables: {
          fontFamily: "Vazirmatn, sans-serif",
          fontSize: "15px",
          primaryColor: nodeBg,
          primaryBorderColor: nodeBorder,
          primaryTextColor: dark ? "#e9e6e1" : "#1d1b18",
          secondaryColor: altBg,
          tertiaryColor: altBg,
          lineColor: dark ? "#8b95a7" : "#6b7280",
          textColor: dark ? "#e9e6e1" : "#1d1b18",
          mainBkg: nodeBg,
          noteBkgColor: dark ? "#3a3320" : "#fef9c3",
          noteTextColor: dark ? "#f5f0dc" : "#3f3a1f",
          actorBkg: nodeBg,
          actorBorder: nodeBorder,
          signalColor: dark ? "#c9cfdb" : "#374151",
          signalTextColor: dark ? "#e9e6e1" : "#1d1b18",
          // mindmap / timeline / journey branch colors
          ...Object.fromEntries(
            [accent, "#0284c7", "#ea580c", "#059669", "#e11d48", "#ca8a04", "#0d9488", "#64748b", "#65a30d", "#0891b2", "#d97706", "#be123c"].flatMap((c, i) => [
              [`cScale${i}`, c],
              [`cScaleLabel${i}`, "#ffffff"],
            ]),
          ),
        },
        flowchart: { htmlLabels: true, curve: "basis", padding: 14 },
        sequence: { mirrorActors: false },
      });
      try {
        const out = await mermaid.render(`m${id}${theme}`, chart.trim());
        if (!cancelled) {
          setSvg(out.svg);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
        document.getElementById(`dm${id}${theme}`)?.remove();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chart, id, theme]);

  return (
    <figure className="not-prose my-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        onClick={() => !error && setZoom(true)}
        className="group relative cursor-zoom-in rounded-2xl border border-line bg-surface p-4 sm:p-6"
      >
        {error ? (
          <pre className="overflow-x-auto whitespace-pre-wrap text-left text-xs text-red-500" dir="ltr">
            {`Diagram error: ${error}\n\n${chart}`}
          </pre>
        ) : (
          <div ref={ref} className="mermaid-box min-h-24">
            {svg ? <div dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="h-40 animate-pulse rounded-xl bg-surface-2" />}
          </div>
        )}
        {!error && (
          <span className="absolute left-3 top-3 rounded-md bg-surface-2 px-2 py-0.5 text-[11px] text-muted opacity-0 transition group-hover:opacity-100">
            بزرگ‌نمایی
          </span>
        )}
      </motion.div>
      {caption && <figcaption className="mt-2 text-center text-sm text-muted">{caption}</figcaption>}
      {zoom && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setZoom(false)}
        >
          <div
            className="mermaid-box max-h-[90vh] w-full max-w-6xl overflow-auto rounded-2xl bg-surface p-6 [&_svg]:!max-w-none [&_svg]:min-w-full"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </div>
      )}
    </figure>
  );
}

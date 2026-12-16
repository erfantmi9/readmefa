"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Book } from "@/lib/books";
import { Book3D } from "@/components/BookCover";

type HeroVisualProps = { books: Book[] };

/* fan layout: [left, center, right]; the first book is the hero in the middle */
const fan = [
  { slot: "hero-book-side hero-book-left", rotate: -7, width: "w-24 sm:w-36 lg:w-40" },
  { slot: "hero-book-main", rotate: 0, width: "w-32 sm:w-48 lg:w-52" },
  { slot: "hero-book-side hero-book-right", rotate: 7, width: "w-24 sm:w-36 lg:w-40" },
];

/* bar heights before → after "sorting" (fractions of the track) */
const bars = [
  [0.55, 0.22],
  [0.88, 0.36],
  [0.22, 0.48],
  [0.66, 0.58],
  [0.36, 0.7],
  [0.98, 0.82],
  [0.48, 0.98],
];

export function HeroVisual({ books }: HeroVisualProps) {
  const reduced = useReducedMotion();
  const [main, ...rest] = books;
  // visual order left → right; the hero book sits in the middle
  const ordered = [rest[1], main, rest[0]].filter(Boolean) as Book[];

  return (
    <div className="hero-stage">
      <div className="hero-stage-frame" aria-hidden="true" />

      <div className="hero-fan" dir="ltr">
        {ordered.map((book) => {
          const pos = book === main ? fan[1] : book === rest[1] ? fan[0] : fan[2];
          return (
            <motion.div
              key={book.slug}
              className={`hero-book ${pos.slot} group`}
              style={{ "--book": book.color } as CSSProperties}
              initial={reduced ? false : { opacity: 0, y: 36, rotate: pos.rotate }}
              animate={{ opacity: 1, y: 0, rotate: pos.rotate }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 120, damping: 17, delay: book === main ? 0.12 : 0.22 }
              }
            >
              <span className="hero-book-glow" aria-hidden="true" />
              <Link
                href={`/books/${book.slug}`}
                className="hero-book-link"
                aria-label={`خواندن ${book.titleFa}`}
              >
                <Book3D book={book} size="lg" className={pos.width} priority />
              </Link>
            </motion.div>
          );
        })}
        <div className="shelf-plank hero-plank" aria-hidden="true" />
      </div>

      {/* ---------- learning artifacts (decorative) ---------- */}
      <div className="hero-artifact hero-artifact-graph" aria-hidden="true">
        <div className="hero-artifact-label">
          <span className="hero-artifact-dot" /> dijkstra
        </div>
        <svg viewBox="0 0 150 86">
          <g className="hero-graph-edges">
            <path d="M16 62 52 20M16 62 66 70M52 20 98 26M66 70 98 26M66 70 112 66M98 26 134 46M112 66 134 46" />
          </g>
          <path className="hero-graph-path" pathLength={1} d="M16 62 66 70 98 26 134 46" />
          <g className="hero-graph-nodes">
            <circle cx="16" cy="62" r="5" className="is-on" />
            <circle cx="52" cy="20" r="4.5" />
            <circle cx="66" cy="70" r="5" className="is-on" />
            <circle cx="98" cy="26" r="5" className="is-on" />
            <circle cx="112" cy="66" r="4.5" />
            <circle cx="134" cy="46" r="5" className="is-on" />
          </g>
        </svg>
      </div>

      <div className="hero-artifact hero-artifact-quiz" aria-hidden="true">
        <div className="hero-artifact-label">
          <span className="hero-artifact-dot" /> quiz
        </div>
        <p>نوشتن در Leader، خواندن از…؟</p>
        <div className="hero-quiz-option">Follower عقب‌مانده</div>
        <div className="hero-quiz-option is-correct">
          <span className="hero-quiz-check">
            <svg viewBox="0 0 12 12"><path d="M2.5 6.2 5 8.6l4.5-5" /></svg>
          </span>
          خودِ Leader
        </div>
      </div>

      <div className="hero-artifact hero-artifact-sort" aria-hidden="true">
        <div className="hero-artifact-label">
          <span className="hero-artifact-dot" /> merge sort
        </div>
        <div className="hero-sort-bars">
          {bars.map(([a, b], i) => (
            <span
              key={i}
              style={{ "--a": a, "--b": b, "--d": `${i * 0.12}s` } as CSSProperties}
            />
          ))}
        </div>
      </div>

      <div className="hero-artifact hero-artifact-code" aria-hidden="true" dir="ltr">
        <span className="hero-code-accent">await</span> leader.<span className="hero-code-fn">replicate</span>(log)
        <span className="hero-code-cursor" />
      </div>
    </div>
  );
}

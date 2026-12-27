/**
 * Generative cover art: every book gets its own deterministic SVG motif
 * instead of an emoji. Pure (no hooks), so it renders on the server.
 */

type Motif = "log" | "orbits" | "waves" | "grid";

const MOTIF_BY_SLUG: Record<string, Motif> = {
  ddia: "log",
  fse: "orbits",
  "vibe-coding": "waves",
};

function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 300;
const H = 400;

function LogMotif({ seed }: { seed: string }) {
  const r = rng(seed); // created per render, so rendering twice gives the same art
  // rows of segments: an append-only log / SSTables
  const rows = [];
  for (let y = 46, i = 0; y < 250; y += 13, i++) {
    let x = 22 + r() * 30;
    const segs = [];
    while (x < W - 30) {
      const w = 8 + r() * 58;
      const hot = r() > 0.86;
      segs.push(
        <rect key={x} x={x} y={y} width={Math.min(w, W - 22 - x)} height={6} rx={3} fill="#fff" opacity={hot ? 0.95 : 0.12 + r() * 0.28} />,
      );
      x += w + 5 + r() * 8;
    }
    rows.push(<g key={i}>{segs}</g>);
  }
  return <g>{rows}</g>;
}

function OrbitsMotif({ seed }: { seed: string }) {
  const r = rng(seed); // created per render, so rendering twice gives the same art
  const cx = W * 0.62;
  const cy = H * 0.34;
  const rings = [];
  for (let i = 0; i < 7; i++) {
    const rad = 22 + i * 22;
    const a = r() * Math.PI * 2;
    rings.push(
      <g key={i}>
        <circle cx={cx} cy={cy} r={rad} fill="none" stroke="#fff" strokeOpacity={0.14 + (i % 3) * 0.06} strokeWidth={i % 2 ? 1 : 2} strokeDasharray={i % 3 === 1 ? "2 6" : undefined} />
        <circle cx={cx + Math.cos(a) * rad} cy={cy + Math.sin(a) * rad} r={i % 2 ? 3 : 5} fill="#fff" opacity={0.85} />
      </g>,
    );
  }
  return (
    <g>
      {rings}
      <circle cx={cx} cy={cy} r={10} fill="#fff" />
    </g>
  );
}

function WavesMotif({ seed }: { seed: string }) {
  const r = rng(seed); // created per render, so rendering twice gives the same art
  const lines = [];
  const phase = r() * 6;
  for (let i = 0; i < 16; i++) {
    const y0 = 50 + i * 13;
    const amp = 6 + Math.sin(i / 3) * 14 + 14;
    let d = `M -10 ${y0}`;
    for (let x = -10; x <= W + 10; x += 10) {
      d += ` L ${x} ${(y0 + Math.sin(x / 38 + phase + i * 0.35) * amp * Math.sin((i + 2) / 6)).toFixed(1)}`;
    }
    lines.push(<path key={i} d={d} fill="none" stroke="#fff" strokeWidth={i === 7 ? 2.5 : 1.2} strokeOpacity={i === 7 ? 0.95 : 0.14 + (i % 4) * 0.07} />);
  }
  return <g>{lines}</g>;
}

function GridMotif({ seed }: { seed: string }) {
  const r = rng(seed); // created per render, so rendering twice gives the same art
  const cells = [];
  for (let y = 40; y < 260; y += 22)
    for (let x = 22; x < W - 22; x += 22) {
      const v = r();
      cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={16} height={16} rx={4} fill="#fff" opacity={v > 0.82 ? 0.85 : v * 0.18} />);
    }
  return <g>{cells}</g>;
}

export function CoverArt({ slug, color, className }: { slug: string; color: string; className?: string }) {
  const pick = rng(slug)();
  const motif = MOTIF_BY_SLUG[slug] ?? (["log", "orbits", "waves", "grid"] as Motif[])[Math.floor(pick * 4)];
  const id = `cv-${slug}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" style={{ stopColor: `color-mix(in oklab, ${color} 40%, #07070c)` }} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.75" cy="0.15" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <rect width={W} height={H} fill={`url(#${id}-glow)`} />
      {motif === "log" && <LogMotif seed={slug} />}
      {motif === "orbits" && <OrbitsMotif seed={slug} />}
      {motif === "waves" && <WavesMotif seed={slug} />}
      {motif === "grid" && <GridMotif seed={slug} />}
    </svg>
  );
}

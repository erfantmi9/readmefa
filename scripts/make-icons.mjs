// Renders the PWA icons in public/icons from the LogoMark SVG (src/components/Icons.tsx).
// Run once after changing the logo or the palette: node scripts/make-icons.mjs
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const OUT = join(import.meta.dirname, "..", "public", "icons");
const BG = "#f5efe4"; // --bg (light)
const INK = "#1c1915"; // --ink (light)
const ACCENT = "#c2410c"; // --accent

/** The logo on a full square background; `scale` is the logo's share of the side (maskable icons need a safe zone). */
const svg = (size, scale) => {
  const s = (size * scale) / 32;
  const off = (size - 32 * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="${BG}"/>
  <g transform="translate(${off} ${off}) scale(${s})" color="${INK}">
    <rect x="3" y="6" width="6" height="21" rx="1.5" fill="${INK}" opacity="0.9"/>
    <rect x="11" y="3" width="6" height="24" rx="1.5" fill="${ACCENT}"/>
    <rect x="19.5" y="7" width="6" height="20" rx="1.5" fill="${INK}" opacity="0.55" transform="rotate(-12 22.5 17)"/>
    <rect x="2" y="27.5" width="28" height="2" rx="1" fill="${INK}"/>
  </g>
</svg>`;
};

mkdirSync(OUT, { recursive: true });
const icons = [
  ["icon-192.png", 192, 0.72],
  ["icon-512.png", 512, 0.72],
  ["maskable-512.png", 512, 0.56],
  ["apple-touch-icon.png", 180, 0.68],
];
for (const [name, size, scale] of icons) {
  await sharp(Buffer.from(svg(size, scale))).png({ compressionLevel: 9 }).toFile(join(OUT, name));
  console.log(`✓ public/icons/${name}`);
}

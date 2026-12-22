// Renders public/og.png, the 1200x630 picture shown when a link to the site is shared (Telegram, WhatsApp, LinkedIn...).
// Run after changing the logo, the palette or the covers: node scripts/make-og-image.mjs
import sharp from "sharp";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const W = 1200, H = 630;
const BG = "#100f0d"; // --bg (dark)
const SURFACE = "#181613";
const INK = "#efe8dc";
const MUTED = "#a39a8b";
const ACCENT = "#c2410c";
const COVERS = ["ddia", "ai-engineering", "grokking", "fse"];
const FONT = "Tahoma, 'Segoe UI', sans-serif"; // Persian-capable system fonts; librsvg shapes the text

const logo = (x, y, s) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="3" y="6" width="6" height="21" rx="1.5" fill="${INK}" opacity="0.9"/>
    <rect x="11" y="3" width="6" height="24" rx="1.5" fill="${ACCENT}"/>
    <rect x="19.5" y="7" width="6" height="20" rx="1.5" fill="${INK}" opacity="0.55" transform="rotate(-12 22.5 17)"/>
    <rect x="2" y="27.5" width="28" height="2" rx="1" fill="${INK}"/>
  </g>`;

// Text column on the right (RTL reading order), covers on the left.
const base = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${BG}"/>
  <rect x="0" y="${H - 10}" width="${W}" height="10" fill="${ACCENT}"/>
  ${logo(1036, 92, 3.4)}
  <text x="1140" y="290" text-anchor="end" font-family="Consolas, monospace" font-size="78" font-weight="700" fill="${INK}">Readme<tspan fill="${ACCENT}">.fa</tspan></text>
  <text x="1140" y="370" text-anchor="end" font-family="${FONT}" font-size="36" font-weight="700" fill="${INK}">کتاب‌های مهندسی نرم‌افزار</text>
  <text x="1140" y="430" text-anchor="end" font-family="${FONT}" font-size="30" fill="${MUTED}">به فارسی، با نمودار، تمرین و مرور</text>
  <text x="1140" y="548" text-anchor="end" font-family="Consolas, monospace" font-size="34" fill="${MUTED}">rdme.ir</text>
  <rect x="40" y="60" width="560" height="510" rx="24" fill="${SURFACE}"/>
</svg>`;

// Two rows of two covers inside the card.
const CW = 190, CH = Math.round((CW * 672) / 512);
const spots = [[100, 85], [340, 85], [100, 335], [340, 335]];
const covers = await Promise.all(
  COVERS.map(async (slug, i) => ({
    input: await sharp(join(ROOT, "public", "covers", `${slug}.webp`))
      .resize(CW, Math.min(CH, 230), { fit: "cover", position: "top" })
      .png()
      .toBuffer(),
    left: spots[i][0],
    top: spots[i][1],
  })),
);

await sharp(Buffer.from(base))
  .composite(covers)
  .png({ compressionLevel: 9 })
  .toFile(join(ROOT, "public", "og.png"));

console.log("wrote public/og.png");

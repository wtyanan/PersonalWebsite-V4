/**
 * Regenerates the two derived images:
 *   - src/assets/portrait.jpg  (downscaled from the original in assets/)
 *   - public/og.png            (1200x630 social card)
 *
 * Run with `yarn images` after changing the source portrait or the tagline.
 */
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_PORTRAIT = path.join(root, 'assets/portrait-original.jpg');
const PORTRAIT = path.join(root, 'src/assets/portrait.jpg');
const OG = path.join(root, 'public/og.png');
// Geist only ships as woff2, which the text renderer cannot load.
const FONT = 'Segoe UI';

const NAME = 'Terry Wang';
const TAGLINE = 'Software Engineer @ Cresta  |  Ex-Google  |  UWaterloo';
const SITE = 'tianyu.wang';

/** The portrait renders at 32px, so 128px covers 3x displays. */
await sharp(SOURCE_PORTRAIT)
  .resize(128, 128, { fit: 'cover', kernel: 'lanczos3' })
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(PORTRAIT);

/** One line of text, trimmed to its ink and scaled to a pixel height. */
async function line(text, { height, color, weight }) {
  const rendered = await sharp({
    text: {
      text: `<span foreground="${color}" font_weight="${weight}">${text}</span>`,
      font: FONT,
      rgba: true,
      dpi: 600,
    },
  })
    .png()
    .toBuffer();
  const trimmed = await sharp(rendered).trim().toBuffer();
  return sharp(trimmed).resize({ height }).png().toBuffer();
}

const W = 1200;
const H = 630;
const LEFT = 88;
const STRANDS = 84;

/** The header's threads at rest. The live version is in Ribbon.tsx. */
const strand = (t, x) =>
  0.6 - 0.34 * x + 0.13 * Math.sin(x * 5.2 + 0.5) +
  (t - 0.5) * (0.34 + 0.24 * Math.sin(x * 3.4 + 0.2)) * Math.cos(x * 5.4 + t * 1.25) +
  0.035 * Math.sin(x * 9 + t * 3.2);

const threads = Array.from({ length: STRANDS }, (_, i) => {
  const t = i / (STRANDS - 1);
  const points = Array.from({ length: 121 }, (_, p) => {
    const x = p / 120;
    return `${(x * W).toFixed(1)},${(strand(t, x) * H * 1.05).toFixed(1)}`;
  });
  const opacity = 0.25 + 0.75 * Math.sin(Math.PI * t) ** 0.8;
  return `<polyline points="${points.join(' ')}" opacity="${opacity.toFixed(2)}"/>`;
});

const backdrop = Buffer.from(`
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <linearGradient id="ground" x2="0" y2="1">
        <stop stop-color="#0d1722"/><stop offset="1" stop-color="#06090d"/>
      </linearGradient>
      <linearGradient id="thread" gradientUnits="userSpaceOnUse" x2="${W}">
        <stop stop-color="#abcdef" stop-opacity="0.12"/><stop offset="0.62" stop-color="#abcdef" stop-opacity="0.42"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#ground)"/>
    <g fill="none" stroke="url(#thread)">${threads.join('')}</g>
  </svg>`);

await sharp(backdrop)
  .composite([
    { input: await line(SITE, { height: 26, color: '#abcdef', weight: 500 }), left: LEFT, top: 80 },
    { input: await line(NAME, { height: 150, color: '#eef4fa', weight: 600 }), left: LEFT, top: 216 },
    { input: await line(TAGLINE, { height: 34, color: '#c3d0dd', weight: 400 }), left: LEFT, top: 516 },
  ])
  .png({ compressionLevel: 9 })
  .toFile(OG);

console.log('wrote', path.relative(root, PORTRAIT), 'and', path.relative(root, OG));

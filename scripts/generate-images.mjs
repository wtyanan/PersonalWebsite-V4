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

/** The portrait renders at 36px, so 128px covers 3x displays. */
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

const NAVY = '#0b1728';
const LEFT = 72;

await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#abcdef' } })
  .composite([
    { input: await line(TAGLINE, { height: 31, color: NAVY, weight: 500 }), left: LEFT, top: 72 },
    { input: await line(SITE, { height: 27, color: NAVY, weight: 500 }), left: 982, top: 72 },
    { input: await line(NAME, { height: 194, color: NAVY, weight: 600 }), left: LEFT - 4, top: 364 },
  ])
  .png({ compressionLevel: 9, palette: true })
  .toFile(OG);

console.log('wrote', path.relative(root, PORTRAIT), 'and', path.relative(root, OG));

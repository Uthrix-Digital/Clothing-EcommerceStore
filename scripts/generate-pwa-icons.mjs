// Builds the PWA / home-screen icons from the brand wordmark.
// The logo is wide ("KokoKids" + tagline), so the icon stacks "Koko" over
// "Kids" on a white square. Run after changing the logo:
//   node scripts/generate-pwa-icons.mjs
import sharp from 'sharp';

const LOGO = 'public/images/brand/logo.svg';
const DENSITY = 400; // renders the 791x201 viewBox at ~4400x1120
const BG = '#ffffff';

// Word boxes as fractions of the rendered logo (tagline excluded)
const WORDS = {
  koko: { left: 0, top: 0, right: 0.503, bottom: 0.7 },
  kids: { left: 0.509, top: 0, right: 1, bottom: 0.7 },
};

async function word(rendered, meta, box) {
  const left = Math.round(box.left * meta.width);
  const top = Math.round(box.top * meta.height);
  const buffer = await sharp(rendered)
    .extract({
      left,
      top,
      width: Math.round(box.right * meta.width) - left,
      height: Math.round(box.bottom * meta.height) - top,
    })
    .png()
    .toBuffer();
  // Trim the transparent margin so both words line up exactly
  return sharp(buffer).trim().png().toBuffer({ resolveWithObject: true });
}

// The two words stacked and centred, as one transparent image
async function mark() {
  const rendered = await sharp(LOGO, { density: DENSITY }).png().toBuffer();
  const meta = await sharp(rendered).metadata();
  const koko = await word(rendered, meta, WORDS.koko);
  const kids = await word(rendered, meta, WORDS.kids);

  const gap = Math.round(koko.info.height * 0.12);
  const width = Math.max(koko.info.width, kids.info.width);
  const height = koko.info.height + gap + kids.info.height;

  return sharp({
    create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      { input: koko.data, left: Math.round((width - koko.info.width) / 2), top: 0 },
      {
        input: kids.data,
        left: Math.round((width - kids.info.width) / 2),
        top: koko.info.height + gap,
      },
    ])
    .png()
    .toBuffer();
}

// `content` is how much of the square the mark may fill (its longer side)
async function icon(markPng, size, content, file) {
  const inner = Math.round(size * content);
  const resized = await sharp(markPng)
    .resize(inner, inner, { fit: 'inside' })
    .png()
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: BG } })
    .composite([{ input: resized, gravity: 'center' }])
    .flatten({ background: BG })
    .png({ compressionLevel: 9 })
    .toFile(file);
  console.log('wrote', file);
}

const m = await mark();
await icon(m, 192, 0.8, 'public/icons/icon-192.png');
await icon(m, 512, 0.8, 'public/icons/icon-512.png');
// Maskable: Android may crop to a circle, so stay inside the 80% safe zone
// (the mark's corners must fit a circle of 0.8 * size)
await icon(m, 512, 0.56, 'public/icons/icon-maskable-512.png');
// iOS rounds the corners itself and wants no transparency
await icon(m, 180, 0.76, 'src/app/apple-icon.png');
// Search results favicon: Google needs a square that is a multiple of 48px
// (favicon.ico is 32x32, so Google skips it). Next links app/icon.png itself.
await icon(m, 192, 0.8, 'src/app/icon.png');

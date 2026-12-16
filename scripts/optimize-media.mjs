/**
 * Pipeline média — Service Cordial
 * --------------------------------
 * Lit les originaux haute définition de `media-src/` (jamais déployés) et
 * produit dans `public/media/` des déclinaisons légères :
 *   - images : AVIF + WebP à plusieurs largeurs (pour `srcset`) + un JPEG de repli
 *   - un placeholder flou (LQIP) encodé en base64 dans le manifeste
 *   - vidéo : MP4 H.264 desktop (720p) + mobile (480p), sans piste audio, + poster
 *
 * Le manifeste `src/content/media-manifest.json` est lu par le composant <Picture>.
 *
 * Usage : npm run media        (à relancer après ajout/modification d'un original)
 */
import { mkdir, writeFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'media-src');
const OUT = path.join(ROOT, 'public', 'media');
const MANIFEST = path.join(ROOT, 'src', 'content', 'media-manifest.json');

const DEFAULT_WIDTHS = [480, 960, 1600];

/** Catalogue : identifiant stable -> fichier original + largeurs utiles. */
const ONLY_VIDEO = process.argv.includes('--video');

const IMAGES = {
  'hero-float-1': { file: 'img2_hero.jpg', widths: [400, 800] },
  'hero-float-2': { file: 'img3_hero.jpg', widths: [400, 800] },
  'hero-float-3': { file: 'img_hero.jpeg', widths: [400, 800] },
  'mission-anniversaire': { file: 'img1.jpg' },
  'mission-romantique': { file: 'img2.jpg' },
  'mission-remerciements': { file: 'apropos.jpeg', widths: [480, 960, 1200] },
  'pack-amour': { file: 'bouquet-pack-amour-complet.png', widths: [400, 800, 1200] },
  'pack-amour-revisite': { file: 'pack-amour-revisitée.jpg', widths: [400, 800, 1200] },
  'pack-anniversaire': { file: 'pack-anniv-avec-bouquet.png', widths: [400, 800, 1200] },
  'pack-bapteme': { file: 'pack-bapteme-revisité.png', widths: [400, 800, 1200] },
  'pack-compose': { file: 'pack-composé-revisité.jpg', widths: [400, 800, 1200] },
  'galerie-1': { file: 'img2.jpg' },
  'galerie-2': { file: 'img5.jpg' },
  'galerie-3': { file: 'img_art4.jpeg', widths: [480, 960, 1560] },
  'galerie-4': { file: 'img_art.jpg' },
  'galerie-5': { file: 'img_art3.jpg' },
  'galerie-6': { file: 'img_art2.jpg' },
};

const VIDEOS = {
  'hero-video': { file: 'video.mp4' },
};

const kb = (n) => `${(n / 1024).toFixed(0)} Ko`;
let totalIn = 0;
let totalOut = 0;

async function size(p) {
  return (await stat(p)).size;
}

async function processImage(id, { file, widths = DEFAULT_WIDTHS }) {
  const input = path.join(SRC, file);
  const base = sharp(input, { failOn: 'none' }).rotate();
  const meta = await base.metadata();
  const usable = widths.filter((w) => w <= meta.width);
  if (!usable.length) usable.push(meta.width);

  totalIn += await size(input);
  for (const w of usable) {
    const resized = sharp(input).rotate().resize({ width: w, withoutEnlargement: true });
    const avif = path.join(OUT, `${id}-${w}.avif`);
    const webp = path.join(OUT, `${id}-${w}.webp`);
    await resized.clone().avif({ quality: 50, effort: 6 }).toFile(avif);
    await resized.clone().webp({ quality: 74, effort: 6 }).toFile(webp);
    totalOut += (await size(avif)) + (await size(webp));
  }
  // JPEG de repli (navigateurs très anciens) à la largeur intermédiaire
  const mid = usable[Math.min(1, usable.length - 1)];
  const jpg = path.join(OUT, `${id}-${mid}.jpg`);
  await sharp(input).rotate().resize({ width: mid }).jpeg({ quality: 72, mozjpeg: true }).toFile(jpg);
  totalOut += await size(jpg);

  // Placeholder flou ~ 300 octets
  const lqip = await sharp(input).rotate().resize({ width: 24 }).blur(1.2).webp({ quality: 40 }).toBuffer();

  const ratio = meta.orientation >= 5 ? meta.height / meta.width : meta.width / meta.height;
  return {
    widths: usable,
    fallback: mid,
    ratio: Number(ratio.toFixed(4)),
    lqip: `data:image/webp;base64,${lqip.toString('base64')}`,
  };
}

async function processLogo() {
  const input = path.join(SRC, 'logo.png');
  for (const w of [96, 192]) {
    await sharp(input).resize({ width: w }).webp({ quality: 90 }).toFile(path.join(OUT, `logo-${w}.webp`));
    await sharp(input).resize({ width: w }).png({ compressionLevel: 9, palette: true }).toFile(path.join(OUT, `logo-${w}.png`));
  }
  // Favicons
  const square = (s) =>
    sharp(input).resize({ width: s, height: s, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
  await square(32).png().toFile(path.join(ROOT, 'public', 'favicon-32.png'));
  await square(180).flatten({ background: '#0F172A' }).png().toFile(path.join(ROOT, 'public', 'apple-touch-icon.png'));
  await square(512).png().toFile(path.join(ROOT, 'public', 'icon-512.png'));
}

async function processOgImage() {
  // Image de partage réseaux sociaux 1200x630
  await sharp(path.join(SRC, 'img_hero.jpeg'))
    .resize(1200, 630, { fit: 'cover', position: 'attention' })
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(path.join(ROOT, 'public', 'og-image.jpg'));
}

function processVideo(id, { file }) {
  const input = path.join(SRC, file);
  const run = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
  const common = ['-an', '-c:v', 'libx264', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
  // La vidéo source est en portrait (720×1280 après rotation) : on fixe la LARGEUR, jamais la hauteur.
  run(['-i', input, '-vf', 'scale=720:-2', '-crf', '28', ...common, path.join(OUT, `${id}-720.mp4`)]);
  run(['-i', input, '-vf', 'scale=480:-2', '-crf', '30', ...common, path.join(OUT, `${id}-480.mp4`)]);
  // Poster : image nette prise à 5 s (la 1re image est floue de mouvement)
  run(['-ss', '5', '-i', input, '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '4', path.join(OUT, `${id}-poster.jpg`)]);
  return { sources: [`${id}-480.mp4`, `${id}-720.mp4`], poster: `${id}-poster.jpg` };
}

await mkdir(OUT, { recursive: true });
const manifest = { images: {}, videos: {} };

if (ONLY_VIDEO) {
  // régénère uniquement les vidéos en conservant les images déjà produites
  const { readFile } = await import('node:fs/promises');
  manifest.images = JSON.parse(await readFile(MANIFEST, 'utf8')).images;
} else {
  for (const [id, cfg] of Object.entries(IMAGES)) {
    manifest.images[id] = await processImage(id, cfg);
    console.log(`✔ ${id}`);
  }
  await processLogo();
  await processOgImage();
}

for (const [id, cfg] of Object.entries(VIDEOS)) {
  const input = path.join(SRC, cfg.file);
  if (!existsSync(input)) continue;
  totalIn += await size(input);
  manifest.videos[id] = processVideo(id, cfg);
  for (const f of [...manifest.videos[id].sources, manifest.videos[id].poster]) totalOut += await size(path.join(OUT, f));
  console.log(`✔ ${id}`);
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`\nOriginaux : ${kb(totalIn)} → toutes déclinaisons confondues : ${kb(totalOut)}`);

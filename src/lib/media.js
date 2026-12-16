import manifest from '../content/media-manifest.json';

export const API = {
  content: '/.netlify/functions/content',
  login: '/.netlify/functions/admin-login',
  media: '/.netlify/functions/media',
  history: '/.netlify/functions/content-history',
};

/** Largeurs générées côté navigateur pour les images envoyées via le back-office. */
export const UPLOAD_WIDTHS = [800, 1600];

const mediaUrl = (file) => `/media/${file}`;
const uploadUrl = (key, w) => `${API.media}?key=${encodeURIComponent(`${key}-${w}.webp`)}`;

/**
 * Transforme une référence d'image du contenu en données exploitables par <Picture>.
 * @returns {{ src: string, sources: {type: string, srcSet: string}[], ratio?: number, lqip?: string } | null}
 */
export function resolveImage(ref) {
  if (!ref) return null;

  if (typeof ref === 'string' && ref.startsWith('upload:')) {
    const [key, ratio] = ref.slice(7).split('|');
    return {
      src: uploadUrl(key, UPLOAD_WIDTHS[0]),
      sources: [{ type: 'image/webp', srcSet: UPLOAD_WIDTHS.map((w) => `${uploadUrl(key, w)} ${w}w`).join(', ') }],
      ratio: ratio ? Number(ratio) : undefined,
    };
  }

  const entry = manifest.images[ref];
  if (entry) {
    const set = (ext) => entry.widths.map((w) => `${mediaUrl(`${ref}-${w}.${ext}`)} ${w}w`).join(', ');
    return {
      src: mediaUrl(`${ref}-${entry.fallback}.jpg`),
      sources: [
        { type: 'image/avif', srcSet: set('avif') },
        { type: 'image/webp', srcSet: set('webp') },
      ],
      ratio: entry.ratio,
      lqip: entry.lqip,
    };
  }

  // URL libre (https://…) ou chemin public
  return { src: ref, sources: [] };
}

export function resolveVideo(ref) {
  const entry = manifest.videos[ref];
  if (!entry) return null;
  const [small, large] = entry.sources;
  return { small: mediaUrl(small), large: mediaUrl(large), poster: mediaUrl(entry.poster) };
}

/** Liste des images disponibles (pour le sélecteur du back-office). */
export const libraryImages = Object.keys(manifest.images);
export const libraryVideos = Object.keys(manifest.videos);
export const isVideoRef = (ref) => Boolean(manifest.videos[ref]);

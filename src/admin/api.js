import { API, UPLOAD_WIDTHS } from '../lib/media';

const TOKEN_KEY = 'sc-admin-token';

export const getToken = () => {
  try {
    const raw = sessionStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const { token, exp } = JSON.parse(raw);
    return exp > Date.now() ? token : null;
  } catch {
    return null;
  }
};
export const setToken = (token, expiresIn) =>
  sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ token, exp: Date.now() + expiresIn - 60_000 }));
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);

export class AuthError extends Error {}

async function call(url, { method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(url, {
    method,
    body,
    cache: 'no-store',
    headers: { ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}), ...headers },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) throw new AuthError(data.error || 'Session expirée');
  if (!res.ok) throw new Error(data.error || `Erreur ${res.status}`);
  return data;
}

export async function login(password) {
  const res = await fetch(API.login, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 404) throw new Error('API introuvable : le back-office fonctionne une fois le site déployé sur Netlify (ou avec « netlify dev » en local).');
  if (!res.ok) throw new Error(data.error || `Erreur ${res.status}`);
  setToken(data.token, data.expiresIn);
}

export const fetchContent = () => call(API.content);
export const saveContent = (content) =>
  call(API.content, { method: 'PUT', body: JSON.stringify(content), headers: { 'Content-Type': 'application/json' } });
export const listHistory = () => call(API.history);
export const getVersion = (key) => call(`${API.history}?key=${encodeURIComponent(key)}`);
export const listUploads = () => call(`${API.media}?list=1`);
export const deleteUpload = (id) => call(`${API.media}?id=${id}`, { method: 'DELETE' });

/** Redimensionne dans le navigateur (WebP 800 px et 1600 px) puis envoie : jamais d'image de 10 Mo sur le serveur. */
export async function uploadImage(file, onProgress = () => {}) {
  if (!file.type.startsWith('image/')) throw new Error('Choisissez un fichier image.');
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const ratio = (bitmap.width / bitmap.height).toFixed(4);
  const { id } = await call(`${API.media}?new=1`, { method: 'POST' });

  for (const [i, w] of UPLOAD_WIDTHS.entries()) {
    const width = Math.min(w, bitmap.width);
    const height = Math.round(width / ratio);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.8));
    const type = blob?.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    const data = type === 'image/webp' ? blob : await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.82));
    if (type !== 'image/webp') throw new Error('Ce navigateur ne sait pas produire du WebP : utilisez Chrome, Edge, Firefox ou Safari récent.');
    await call(`${API.media}?id=${id}&w=${w}&ratio=${ratio}&name=${encodeURIComponent(file.name)}`, {
      method: 'POST',
      body: data,
      headers: { 'Content-Type': type },
    });
    onProgress((i + 1) / UPLOAD_WIDTHS.length);
  }
  bitmap.close?.();
  return `upload:${id}|${ratio}`;
}

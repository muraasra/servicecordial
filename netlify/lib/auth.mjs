/**
 * Authentification du back-office.
 *
 * - Mot de passe défini dans la variable d'environnement Netlify ADMIN_PASSWORD (jamais dans le code).
 * - Après connexion, le serveur délivre un jeton signé HMAC-SHA256 valable 8 h.
 *   Clé de signature : ADMIN_SECRET (recommandé) ; à défaut elle est dérivée du mot de passe,
 *   ce qui invalide automatiquement tous les jetons quand le mot de passe change.
 */
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

const b64url = (buf) => Buffer.from(buf).toString('base64url');

function secret() {
  const pwd = process.env.ADMIN_PASSWORD;
  if (!pwd) return null;
  return process.env.ADMIN_SECRET || createHash('sha256').update(`service-cordial:${pwd}`).digest('hex');
}

function safeEqual(a, b) {
  const ha = createHash('sha256').update(String(a)).digest();
  const hb = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

export const isConfigured = () => Boolean(process.env.ADMIN_PASSWORD);

export function checkPassword(candidate) {
  const pwd = process.env.ADMIN_PASSWORD;
  return Boolean(pwd) && typeof candidate === 'string' && safeEqual(candidate, pwd);
}

export function issueToken() {
  const payload = b64url(JSON.stringify({ exp: Date.now() + TOKEN_TTL_MS }));
  const sig = createHmac('sha256', secret()).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresIn: TOKEN_TTL_MS };
}

export function verifyRequest(req) {
  const key = secret();
  if (!key) return false;
  const header = req.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expected = createHmac('sha256', key).update(payload).digest('base64url');
  if (!safeEqual(sig, expected)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return typeof exp === 'number' && exp > Date.now();
  } catch {
    return false;
  }
}

export const json = (data, init = {}) =>
  new Response(JSON.stringify(data), {
    ...init,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...(init.headers || {}) },
  });

export const unauthorized = () => json({ error: 'Non autorisé' }, { status: 401 });

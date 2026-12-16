import { getStore } from '@netlify/blobs';
import { checkPassword, isConfigured, issueToken, json } from '../lib/auth.mjs';

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

/** POST { password } → { token } — avec limitation à 5 essais / 15 min par adresse IP. */
export default async (req, context) => {
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée' }, { status: 405 });
  if (!isConfigured()) {
    return json({ error: "Back-office non configuré : définissez ADMIN_PASSWORD dans Netlify (Site configuration → Environment variables)." }, { status: 503 });
  }

  const store = getStore('sc-security');
  const ip = context?.ip || req.headers.get('x-nf-client-connection-ip') || 'inconnue';
  const key = `login-${ip.replace(/[^\w.:-]/g, '_')}`;
  const now = Date.now();
  const record = (await store.get(key, { type: 'json' }).catch(() => null)) || { count: 0, first: now };
  if (now - record.first > WINDOW_MS) Object.assign(record, { count: 0, first: now });

  if (record.count >= MAX_ATTEMPTS) {
    const wait = Math.ceil((record.first + WINDOW_MS - now) / 60000);
    return json({ error: `Trop de tentatives. Réessayez dans ${wait} min.` }, { status: 429 });
  }

  let password = '';
  try {
    ({ password } = await req.json());
  } catch {
    /* corps invalide */
  }

  if (!checkPassword(password)) {
    record.count += 1;
    await store.setJSON(key, record);
    await new Promise((r) => setTimeout(r, 600)); // ralentit le force brute
    return json({ error: 'Mot de passe incorrect.' }, { status: 401 });
  }

  await store.delete(key).catch(() => {});
  return json(issueToken());
};

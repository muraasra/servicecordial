import { getStore } from '@netlify/blobs';
import { json, unauthorized, verifyRequest } from '../lib/auth.mjs';

/**
 * GET  → liste des versions archivées (authentifié)
 * GET ?key=history/… → contenu d'une version archivée (authentifié)
 */
export default async (req) => {
  if (!verifyRequest(req)) return unauthorized();
  const store = getStore('sc-content');
  const key = new URL(req.url).searchParams.get('key');

  if (key) {
    if (!/^history\/\d+$/.test(key)) return json({ error: 'Clé invalide' }, { status: 400 });
    const data = await store.get(key, { type: 'json' });
    return data ? json(data) : json({ error: 'Introuvable' }, { status: 404 });
  }

  const { blobs } = await store.list({ prefix: 'history/' });
  const versions = blobs
    .map((b) => ({ key: b.key, date: new Date(Number(b.key.split('/')[1])).toISOString() }))
    .sort((a, b) => b.key.localeCompare(a.key));
  return json({ versions });
};

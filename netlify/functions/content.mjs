import { getStore } from '@netlify/blobs';
import { purgeCache } from '@netlify/functions';
import { json, unauthorized, verifyRequest } from '../lib/auth.mjs';

const STORE = 'sc-content';
const KEY = 'content';
const CACHE_TAG = 'sc-content';
const MAX_BYTES = 256 * 1024;
const HISTORY_KEEP = 15;

/**
 * GET  → contenu publié (ou {} si le back-office n'a jamais servi).
 *        Mis en cache par le CDN Netlify jusqu'à la prochaine publication :
 *        la fonction n'est donc quasiment jamais exécutée pour les visiteurs.
 * PUT  → (authentifié) publie un nouveau contenu, archive l'ancien, purge le cache CDN.
 */
export default async (req) => {
  const store = getStore(STORE);

  if (req.method === 'GET') {
    const data = (await store.get(KEY, { type: 'json' }).catch(() => null)) || {};
    return new Response(JSON.stringify(data), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=31536000, stale-while-revalidate=60',
        'Netlify-Cache-Tag': CACHE_TAG,
      },
    });
  }

  if (req.method === 'PUT') {
    if (!verifyRequest(req)) return unauthorized();
    const raw = await req.text();
    if (raw.length > MAX_BYTES) return json({ error: 'Contenu trop volumineux.' }, { status: 413 });
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return json({ error: 'JSON invalide.' }, { status: 400 });
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return json({ error: 'Format inattendu.' }, { status: 400 });

    // Archive de la version précédente (restaurable depuis le back-office)
    const previous = await store.get(KEY, { type: 'json' }).catch(() => null);
    if (previous) {
      await store.setJSON(`history/${Date.now()}`, previous);
      const { blobs } = await store.list({ prefix: 'history/' });
      const old = blobs.map((b) => b.key).sort().slice(0, Math.max(0, blobs.length - HISTORY_KEEP));
      await Promise.all(old.map((k) => store.delete(k)));
    }

    data.updatedAt = new Date().toISOString();
    await store.setJSON(KEY, data);
    await purgeCache({ tags: [CACHE_TAG] }).catch((e) => console.warn('purgeCache', e?.message));
    return json({ ok: true, updatedAt: data.updatedAt });
  }

  return json({ error: 'Méthode non autorisée' }, { status: 405 });
};

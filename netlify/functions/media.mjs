import { getStore } from '@netlify/blobs';
import { randomBytes } from 'node:crypto';
import { json, unauthorized, verifyRequest } from '../lib/auth.mjs';

const MAX_BYTES = 3 * 1024 * 1024;
const ALLOWED = ['image/webp', 'image/jpeg', 'image/png', 'image/avif'];
const KEY_RE = /^[a-z0-9]{12}-\d{2,4}\.(webp|jpg|png|avif)$/;

/**
 * GET  ?key=xxxx-800.webp → sert une image envoyée depuis le back-office
 *       (cache navigateur 1 an + cache CDN durable : les clés sont uniques, donc immuables)
 * POST ?id=xxxx&w=800 (authentifié, corps binaire) → stocke une déclinaison
 * POST ?new=1 (authentifié) → réserve un nouvel identifiant
 * GET  ?list=1 (authentifié) → liste des images envoyées
 */
export default async (req) => {
  const store = getStore('sc-media');
  const url = new URL(req.url);

  if (req.method === 'GET' && url.searchParams.get('list')) {
    if (!verifyRequest(req)) return unauthorized();
    const { blobs } = await store.list();
    const ids = [...new Set(blobs.map((b) => b.key.split('-')[0]))];
    const items = await Promise.all(
      ids.map(async (id) => {
        const meta = await store.getMetadata(`${id}-800.webp`).catch(() => null);
        return { id, ratio: meta?.metadata?.ratio, name: meta?.metadata?.name, date: meta?.metadata?.date };
      })
    );
    return json({ items: items.sort((a, b) => String(b.date).localeCompare(String(a.date))) });
  }

  if (req.method === 'GET') {
    const key = url.searchParams.get('key') || '';
    if (!KEY_RE.test(key)) return new Response('Not found', { status: 404 });
    const res = await store.getWithMetadata(key, { type: 'arrayBuffer' });
    if (!res) return new Response('Not found', { status: 404 });
    return new Response(res.data, {
      headers: {
        'Content-Type': res.metadata?.type || 'image/webp',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Netlify-CDN-Cache-Control': 'public, durable, max-age=31536000, immutable',
        'Netlify-Vary': 'query=key',
      },
    });
  }

  if (req.method === 'POST') {
    if (!verifyRequest(req)) return unauthorized();
    if (url.searchParams.get('new')) return json({ id: randomBytes(9).toString('base64url').toLowerCase().replace(/[^a-z0-9]/g, '0').slice(0, 12) });

    const id = url.searchParams.get('id') || '';
    const w = url.searchParams.get('w') || '';
    const type = req.headers.get('content-type') || '';
    const ext = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/avif': 'avif' }[type];
    const key = `${id}-${w}.${ext}`;
    if (!ALLOWED.includes(type) || !KEY_RE.test(key)) return json({ error: 'Fichier refusé' }, { status: 400 });

    const body = await req.arrayBuffer();
    if (body.byteLength > MAX_BYTES) return json({ error: 'Image trop lourde (3 Mo max)' }, { status: 413 });
    await store.set(key, body, {
      metadata: {
        type,
        ratio: url.searchParams.get('ratio') || '',
        name: (url.searchParams.get('name') || '').slice(0, 80),
        date: new Date().toISOString(),
      },
    });
    return json({ ok: true, key });
  }

  if (req.method === 'DELETE') {
    if (!verifyRequest(req)) return unauthorized();
    const id = url.searchParams.get('id') || '';
    if (!/^[a-z0-9]{12}$/.test(id)) return json({ error: 'Identifiant invalide' }, { status: 400 });
    const { blobs } = await store.list({ prefix: `${id}-` });
    await Promise.all(blobs.map((b) => store.delete(b.key)));
    return json({ ok: true });
  }

  return json({ error: 'Méthode non autorisée' }, { status: 405 });
};

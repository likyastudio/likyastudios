// Serves uploaded logos and dish photos: /img/<id> (full size) and /img/<id>?t=1 (list thumbnail).
// Ids are random and a replaced image gets a new id, so responses can be cached for a long time;
// the edge cache keeps D1 reads low when many guests open the same menu.
import type {Env} from '../_lib/env';

export const onRequestGet: PagesFunction<Env, 'id'> = async ({request, env, params, waitUntil}) => {
  const id = String(params.id ?? '');
  if (!/^[a-z0-9]{1,40}$/i.test(id)) return new Response('Not found', {status: 404});
  const cache = caches.default;
  const hit = await cache.match(request);
  if (hit) return hit;
  const thumb = new URL(request.url).searchParams.get('t') === '1';
  const row = await env.DB.prepare(`SELECT mime, ${thumb ? 'COALESCE(thumb, bytes)' : 'bytes'} AS b FROM images WHERE id = ?`)
    .bind(id)
    .first<{mime: string; b: ArrayBuffer | number[]}>();
  if (!row) return new Response('Not found', {status: 404, headers: {'cache-control': 'no-store'}});
  const res = new Response(new Uint8Array(row.b as ArrayBuffer), {
    headers: {
      'content-type': row.mime,
      'cache-control': 'public, max-age=2592000, immutable',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'",
    },
  });
  waitUntil(cache.put(request, res.clone()));
  return res;
};

// Cloudflare Pages Function (free tier): serves Pepper&Carrot's public episode list from our own domain,
// because peppercarrot.com does not allow browsers on other sites to read it directly (no CORS).
// Cached at the edge for 12 hours, so peppercarrot.com is asked at most a few times a day.
const SRC = 'https://www.peppercarrot.com/0_sources/episodes.json';
export async function onRequestGet({ request, waitUntil }) {
  const cache = caches.default, key = new Request(new URL(request.url).origin + '/api/peppercarrot', { method: 'GET' });
  const hit = await cache.match(key);
  if (hit) return hit;
  try {
    const r = await fetch(SRC, { cf: { cacheTtl: 43200, cacheEverything: true } });
    if (!r.ok) throw new Error('upstream ' + r.status);
    const body = await r.text();
    JSON.parse(body); // only cache valid JSON
    const res = new Response(body, { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=43200', 'access-control-allow-origin': '*' } });
    waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (e) {
    return new Response(JSON.stringify({ error: 'unavailable' }), { status: 502, headers: { 'content-type': 'application/json' } });
  }
}

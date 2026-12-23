// Latest uploads from official, licensed anime YouTube channels (RSS, no API key, free).
// Only the channels listed here can be requested. Cached at the edge for 30 minutes.
const CH = { museindia: 'UCYYhAzgWuxPauRXdPpLAX3Q', anione: 'UC67pLBZ_z4Gd46t6mW7uHjA', museasia: 'UCGbshtvS9t-8CW11W7TooQg',
  crunchyroll: 'UC6pGDc4bFGD1_36IKv3FnYg', gigguk: 'UC7dF9qfBMXrSlaaFFDvV_Yg', animeman: 'UC3ETCazlHenpXEsrEJH-k5A', trashtaste: 'UCcmxOGYGF51T1XsqQLewGtQ', mothersbasement: 'UCBs2Y3i14e1NWQxOGliatmg',
  pogo: 'UCZn3GJRxcgrPuHlxSbK00dA', discoverykids: 'UCkg1kqsM6i3QSpUP1JavZew', greengold: 'UCiBigY9XM-HaOxUc269ympg', cnasia: 'UC9hVEGaTpAYMVd-bRsOYKwA',
  cnuk: 'UCGydrkfIhUDNCotYQI8TJhA', nick: 'UC5M_h2S8Ldoc9M6f7B-_m6A', nickjr: 'UCUe6ZpY6TJ0no8jI4l2iLxw', wbkids: 'UC9trsD1jCTXXtN3xIOIU8gg' };
const un = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url), c = u.searchParams.get('c'), id = CH[c];
  if (!id) return new Response('{"error":"unknown channel"}', { status: 400, headers: { 'content-type': 'application/json' } });
  const cache = caches.default, key = new Request(`${u.origin}/api/yt?c=${c}`);
  const hit = await cache.match(key); if (hit) return hit;
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, { headers: { 'User-Agent': 'AnimeLive/1.0 (+https://animelive.cc)' } });
    if (!r.ok) throw new Error('feed ' + r.status);
    const x = await r.text();
    const items = [...x.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(m => {
      const e = m[1], g = re => (e.match(re) || [])[1] || '';
      return { id: g(/<yt:videoId>([^<]+)</), t: un(g(/<title>([^<]+)</)), d: g(/<published>([^<]+)</).slice(0, 10) };
    }).filter(v => v.id);
    if (!items.length) throw new Error('empty');
    const res = new Response(JSON.stringify(items), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=1800' } });
    waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (e) {
    return new Response('{"error":"unavailable"}', { status: 502, headers: { 'content-type': 'application/json' } });
  }
}

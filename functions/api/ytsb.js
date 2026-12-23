// Live ambient light: returns where a video's preview frames are (the small pictures YouTube shows when you hover
// the progress bar). The player shows the frame for the current moment, blurred, behind the video. Free, no API key.
export const parseSpec = (spec, len) => {
  const [base, ...lv] = spec.split('|'), levels = lv.map(s => s.split('#'));
  const i = levels.length > 2 ? 2 : levels.length - 1, // 160×90 frames: sharp enough for the edges
    [w, h, count, cols, rows, iv, name, sigh] = levels[i];
  const n = +count, interval = +iv || Math.max(1000, Math.round((len * 1000) / n));
  return { url: base.replace('$L', i), name, sigh, w: +w, h: +h, count: n, cols: +cols, rows: +rows, interval };
};
export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url), v = u.searchParams.get('v') || '';
  const json = (d, s = 200, cc = 'public, max-age=21600') => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cc } });
  if (!/^[\w-]{11}$/.test(v)) return json({ error: 'bad id' }, 400);
  const cache = caches.default, key = new Request(`${u.origin}/api/ytsb?v=${v}`);
  const hit = await cache.match(key); if (hit) return hit;
  try {
    const r = await fetch(`https://www.youtube.com/watch?v=${v}&hl=en&gl=IN`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', 'Accept-Language': 'en-IN,en;q=0.9', Cookie: 'CONSENT=YES+1; SOCS=CAI' } });
    const t = await r.text(), m = t.match(/"playerStoryboardSpecRenderer":\{"spec":"([^"]+)"/);
    if (!m) return json({ error: 'none' }, 404, 'public, max-age=3600');
    const len = +((t.match(/"lengthSeconds":"(\d+)"/) || [])[1] || 0);
    const res = json(parseSpec(m[1].replace(/\\u0026/g, '&'), len));
    waitUntil(cache.put(key, res.clone()));
    return res;
  } catch { return json({ error: 'unavailable' }, 502, 'no-store'); }
}

// Search inside one approved official YouTube channel (no API key, free). Returns videos and full-series playlists.
// Only the channels listed here can be searched. Results are cached at the edge for a day.
const firstVid = o => { const m = JSON.stringify(o).match(/"videoId":"([\w-]{11})"|\/vi\/([\w-]{11})\//); return m ? m[1] || m[2] : undefined; };
const CH = { museindia: '@museindiachannel', anione: '@anionein', museasia: '@MuseAsia', pogo: '@PogoChannel', discoverykids: '@DiscoveryKidsIN',
  greengold: '@GreenGoldTV', cnasia: '@cartoonnetworkasia', cnuk: '@CartoonNetworkUK', nick: '@Nickelodeon', nickjr: '@NickJr', wbkids: '@WBKids' };
function parse(html) {
  const m = html.match(/var ytInitialData = (\{.*?\});<\/script>/s); if (!m) return [];
  const out = [], seen = new Set();
  const add = x => { const k = x.id || x.list; if (k && x.t && !seen.has(k)) { seen.add(k); out.push(x); } };
  const walk = o => {
    if (!o || typeof o !== 'object') return;
    if (o.videoRenderer) { const v = o.videoRenderer; add({ id: v.videoId, t: (v.title?.runs || []).map(r => r.text).join('') || v.title?.simpleText }); return; }
    if (o.playlistRenderer) { const p = o.playlistRenderer; add({ list: p.playlistId, v: firstVid(p), t: p.title?.simpleText || (p.title?.runs || []).map(r => r.text).join('') }); return; }
    if (o.lockupViewModel) { const l = o.lockupViewModel, t = l.metadata?.lockupMetadataViewModel?.title?.content; if (l.contentId && t) add(/PLAYLIST/.test(l.contentType || '') ? { list: l.contentId, v: firstVid(l), t } : { id: l.contentId, t }); return; }
    if (Array.isArray(o)) o.forEach(walk); else for (const k in o) walk(o[k]);
  };
  walk(JSON.parse(m[1]));
  return out.slice(0, 40);
}
export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url), c = u.searchParams.get('c'), q = (u.searchParams.get('q') || '').trim().slice(0, 80);
  const json = (d, s = 200, cc = 'public, max-age=86400') => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cc } });
  if (!CH[c] || !q) return json({ error: 'bad request' }, 400, 'no-store');
  const cache = caches.default, key = new Request(`${u.origin}/api/ytsearch?c=${c}&q=${encodeURIComponent(q.toLowerCase())}`);
  const hit = await cache.match(key); if (hit) return hit;
  try {
    const r = await fetch(`https://www.youtube.com/${CH[c]}/search?query=${encodeURIComponent(q)}&hl=en&gl=IN`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', 'Accept-Language': 'en-IN,en;q=0.9', Cookie: 'CONSENT=YES+1; SOCS=CAI' } });
    if (!r.ok) throw new Error('yt ' + r.status);
    const items = parse(await r.text());
    if (!items.length) throw new Error('no results');
    const res = json(items); waitUntil(cache.put(key, res.clone())); return res;
  } catch (e) { return json({ error: 'unavailable' }, 502, 'no-store'); }
}

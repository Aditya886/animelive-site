// Music search (free, no API key): searches YouTube and keeps ONLY official uploads, i.e. channels YouTube marks
// as verified or as an official artist, plus YouTube's auto-made "Artist - Topic" channels for licensed music.
// Fan re-uploads, slowed/reverb edits, karaoke and mp3 channels are left out. Cached at the edge for a day.
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', 'Accept-Language': 'en-IN,en;q=0.9', Cookie: 'CONSENT=YES+1; SOCS=CAI' };
const JUNK = /slowed|reverb|sped ?up|nightcore|8d audio|karaoke|instrumental cover|\bremake by\b|ringtone|status video|whatsapp status|#shorts|\bshorts\b|reaction|tutorial|how to (play|sing)|\bcover\b|choreograph|dance video by|\bmashup by\b/i;
const secs = s => (s || '').split(':').reduce((a, x) => a * 60 + +x, 0);
export function parse(html) {
  const m = html.match(/var ytInitialData = (\{.*?\});<\/script>/s); if (!m) return [];
  const out = [], seen = new Set();
  const walk = o => {
    if (!o || typeof o !== 'object') return;
    if (o.videoRenderer) {
      const v = o.videoRenderer, t = (v.title?.runs || []).map(r => r.text).join('') || v.title?.simpleText || '';
      const ch = (v.ownerText?.runs || []).map(r => r.text).join(''), len = v.lengthText?.simpleText;
      const badges = (v.ownerBadges || []).map(b => b.metadataBadgeRenderer?.style || '');
      const official = badges.some(b => /VERIFIED/.test(b)) || / - Topic$/.test(ch);
      const d = secs(len);
      if (v.videoId && t && official && !JUNK.test(t) && d >= 60 && d <= 1500 && !seen.has(v.videoId)) {
        seen.add(v.videoId); out.push({ id: v.videoId, t, ch: ch.replace(/ - Topic$/, ''), len, a: badges.some(b => /ARTIST/.test(b)) || / - Topic$/.test(ch) ? 1 : 0 });
      }
      return;
    }
    if (Array.isArray(o)) o.forEach(walk); else for (const k in o) walk(o[k]);
  };
  walk(JSON.parse(m[1]));
  return out.slice(0, 30);
}
// Titles for a shared playlist: ?ids=a,b,c (up to 60), from YouTube's public oEmbed.
async function titles(ids, json) {
  const list = ids.split(',').filter(x => /^[\w-]{11}$/.test(x)).slice(0, 60);
  const out = await Promise.all(list.map(async id => {
    try { const r = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`); if (!r.ok) return null; const j = await r.json(); return { id, t: j.title, ch: (j.author_name || '').replace(/ - Topic$/, '') }; } catch { return null; }
  }));
  return json(out.filter(Boolean));
}
export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url), q = (u.searchParams.get('q') || '').trim().slice(0, 100);
  const json = (d, s = 200, cc = 'public, max-age=86400') => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cc } });
  if (u.searchParams.get('ids')) return titles(u.searchParams.get('ids'), json);
  if (q.length < 2) return json({ error: 'bad request' }, 400, 'no-store');
  const cache = caches.default, key = new Request(`${u.origin}/api/ytmusic?v=2&q=${encodeURIComponent(q.toLowerCase())}`);
  const hit = await cache.match(key); if (hit) return hit;
  try {
    // sp=EgIQAQ%3D%3D limits results to videos
    const r = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' song')}&sp=EgIQAQ%253D%253D&hl=en&gl=IN`, { headers: UA });
    if (!r.ok) throw new Error('yt ' + r.status);
    const items = parse(await r.text());
    const res = json(items, 200, items.length ? 'public, max-age=86400' : 'public, max-age=600');
    if (items.length) waitUntil(cache.put(key, res.clone()));
    return res;
  } catch { return json({ error: 'unavailable' }, 502, 'no-store'); }
}

// Dynamic sitemap: fixed pages + top anime, manga, comics, Marvel/DC/animated movies. Rebuilt at most once a day.
import { SITE, anilist } from '../lib/seo.js';
import { COMICS } from '../src/comicdb.js';
import { SERIES } from '../src/library.js';
import { ALL_IDS } from '../src/cartoons.js';

const FIXED = ['/', '/watch-free', '/cartoons', '/vlogs', '/vlogs/food', '/vlogs/gaming', '/vlogs/study', '/vlogs/outdoor', '/vlogs/personal', '/vlogs/travel', '/vlogs/tech', '/vlogs/comedy', '/countdown', '/manga', '/comics', '/movies', '/read', '/read/pc', '/quiz', '/sections', '/about', '/privacy', '/terms'];
const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller', 'Mecha', 'Music'];
async function topIds(type, pages) {
  const ids = [];
  for (let p = 1; p <= pages; p++) {
    try { const d = await anilist(`query($p:Int,$t:MediaType){Page(page:$p,perPage:50){media(type:$t,sort:[POPULARITY_DESC],isAdult:false){id}}}`, { p, t: type }); ids.push(...d.Page.media.map(m => m.id)); } catch { break; }
  }
  return ids;
}
async function wikiFilms(cat) {
  try {
    const u = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&action=query&list=search&srlimit=100&srprop=&srsort=incoming_links_desc&srsearch=' + encodeURIComponent(`deepcat:"${cat}" hastemplate:"Infobox film"`);
    const j = await (await fetch(u, { headers: { 'User-Agent': 'AnimeLive/1.0 (https://animelive.cc)' } })).json();
    return j.query.search.map(s => s.title).filter(t => !/^List of/.test(t));
  } catch { return []; }
}
export async function onRequestGet({ request, waitUntil }) {
  const cache = caches.default, key = new Request(new URL(request.url).origin + '/sitemap.xml');
  const hit = await cache.match(key); if (hit) return hit;
  const [anime, manga, marvel, dc, anim] = await Promise.all([topIds('ANIME', 10), topIds('MANGA', 6), wikiFilms('Films based on Marvel Comics'), wikiFilms('Films based on DC Comics'), wikiFilms('American animated feature films')]);
  const enc = t => encodeURIComponent(t.replace(/ /g, '_'));
  const urls = [...FIXED, ...GENRES.map(g => '/genre/' + encodeURIComponent(g)), ...GENRES.slice(0, 14).map(g => '/manga/genre/' + encodeURIComponent(g)),
    ...anime.map(id => '/anime/' + id), ...manga.map(id => '/manga/' + id), ...COMICS.map(c => '/comics/' + c.slug), ...SERIES.map(s => '/read/s/' + s.slug), ...ALL_IDS.map(id => '/cartoons/' + id),
    ...[...new Set([...marvel, ...dc, ...anim])].map(t => '/movies/' + enc(t))];
  const today = new Date().toISOString().slice(0, 10);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(urls)].map(u => `<url><loc>${SITE}${u.replace(/&/g, '&amp;')}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>`;
  const res = new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=86400' } });
  if (anime.length) waitUntil(cache.put(key, res.clone()));
  return res;
}

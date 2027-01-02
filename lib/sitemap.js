// Sitemaps, split so Google always gets a fast answer: the index and the main pages need no outside data;
// anime, manga and movie lists are built from AniList and Wikipedia, cached for a day, with a time limit.
import { SITE, anilist, kitsuTop, GENRE_LIST as GENRES } from './seo.js';
import { COMICS } from '../src/comicdb.js';
import { SERIES } from '../src/library.js';
import { ALL_IDS } from '../src/cartoons.js';
import { GUIDES } from '../src/guides.js';
import { LEAN_INDEX, lean, soon } from '../src/site.js';

export const PARTS = LEAN_INDEX ? ['main'] : ['main', 'anime', 'manga', 'movies'];
const FIXED = ['/', '/schedule', '/games', '/games/animelive-horizon', '/games/hollow-comet', '/music', '/music/bollywood', '/music/punjabi', '/music/south', '/music/bhojpuri', '/music/devotional', '/music/lofi', '/music/global', '/music/upcoming', '/watch-free', '/cartoons', '/vlogs', '/vlogs/food', '/vlogs/gaming', '/vlogs/study', '/vlogs/outdoor', '/vlogs/personal', '/vlogs/travel', '/vlogs/tech', '/vlogs/comedy', '/countdown', '/manga', '/comics', '/movies', '/read', '/read/pc', '/quiz', '/sections', '/about', '/privacy', '/terms'];
const today = () => new Date().toISOString().slice(0, 10);
const enc = s => encodeURIComponent(s).replace(/'/g, '%27').replace(/[!()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
const xmlRes = (xml, ttl = 86400) => new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': `public, max-age=${ttl}` } });
// How often each kind of page changes, and how important it is (like other sites' sitemaps).
const META = u => u === '/' ? ['daily', '1.0'] : /^\/(games|guides|schedule|watch-free|cartoons|vlogs|music|countdown|movies|manga|comics)$/.test(u) ? ['daily', '0.9']
  : /^\/(vlogs\/|music\/|read$|quiz|genre\/|manga\/genre\/)/.test(u) ? ['weekly', '0.8'] : /^\/(anime|manga|movies|cartoons)\//.test(u) ? ['weekly', '0.7']
  : /^\/(about|privacy|terms|sections)$/.test(u) ? ['monthly', '0.3'] : ['monthly', '0.6'];
const urlset = urls => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(urls)].map(u => { const [f, p] = META(u);
  return `<url>\n<loc>${SITE}${u === '/' ? '/' : u.replace(/&/g, '&amp;')}</loc>\n<lastmod>${today()}</lastmod>\n<changefreq>${f}</changefreq>\n<priority>${p}</priority>\n</url>`; }).join('\n')}\n</urlset>`;

// /sitemap.xml: one plain list of every page. Main pages are instant; anime, manga and movie lists are added from the
// day's cache (and built in the background if missing), so Google always gets a fast, complete-as-possible answer.
export async function allXml(request, waitUntil) {
  const cache = caches.default, origin = new URL(request.url).origin, urls = await BUILD.main();
  for (const part of LEAN_INDEX ? [] : ['anime', 'manga', 'movies']) {
    const key = new Request(`${origin}/sitemap-${part}.xml`), hit = await cache.match(key);
    if (hit) urls.push(...[...(await hit.text()).matchAll(/<loc>https:\/\/animelive\.cc([^<]*)<\/loc>/g)].map(m => m[1].replace(/&amp;/g, '&')));
    else waitUntil(partXml(part, request, waitUntil));
  }
  return xmlRes(urlset(urls), 3600);
}
export const indexXml = () => xmlRes(`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PARTS.map(p => `<sitemap><loc>${SITE}/sitemap-${p}.xml</loc><lastmod>${today()}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>`);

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
// AniList first; if it refuses (it blocks some Cloudflare servers), Kitsu's most popular list with AniList numbers.
const top = async (type, pages) => { const a = await within(topIds(type, pages), 4000); return a?.length ? a : kitsuTop(type, pages * 40); };
const BUILD = {
  main: async () => [...FIXED, '/guides', ...GUIDES.map(g => '/guides/' + g.slug), '/contact', '/editorial-policy', ...GENRES.map(g => '/genre/' + enc(g)), ...GENRES.slice(0, 14).map(g => '/manga/genre/' + enc(g)),
    ...COMICS.map(c => '/comics/' + c.slug), ...SERIES.map(s => '/read/s/' + s.slug), ...ALL_IDS.map(id => '/cartoons/' + id)].filter(u => !lean(u) && !soon(u)),
  anime: async () => (await within(top('ANIME', 10), 9000) || []).map(id => '/anime/' + id),
  manga: async () => (await within(top('MANGA', 6), 9000) || []).map(id => '/manga/' + id),
  movies: async () => { const l = await within(Promise.all([wikiFilms('Films based on Marvel Comics'), wikiFilms('Films based on DC Comics'), wikiFilms('American animated feature films')]), 8000) || [];
    return [...new Set(l.flat())].map(t => '/movies/' + enc(t.replace(/ /g, '_'))); },
};
export async function partXml(part, request, waitUntil) {
  if (!BUILD[part] || !PARTS.includes(part)) return new Response('Not found', { status: 404 });
  const cache = caches.default, key = new Request(`${new URL(request.url).origin}/sitemap-${part}.xml?v=2`);
  const hit = await cache.match(key); if (hit) return hit;
  const urls = await BUILD[part]();
  const res = xmlRes(urlset(urls), urls.length ? 86400 : 600);
  if (urls.length) waitUntil(cache.put(key, res.clone()));
  return res;
}

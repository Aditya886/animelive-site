// Free Movies data (zero cost, allowed with ads):
//  - Release schedule: Wikipedia's "List of American films of <year>" pages (parsed in the browser)
//  - Marvel / DC / animated lists: Wikipedia category search (films with a film infobox), most popular first
//  - Movie page: Wikipedia summary (poster + story) and Wikidata facts (date, director, runtime, genres, trailer)
//  - Where to watch: JustWatch search for the viewer's country; trailers from YouTube (privacy mode)
// Every step has a fallback so a page never ends up empty.
import { SNAP } from './movies-snapshot';

const W = 'https://en.wikipedia.org/w/api.php?origin=*&format=json&formatversion=2&';
async function get(u, ms = 10000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error(r.status); const j = await r.json(); if (j.error) throw new Error(j.error.info); return j; } finally { clearTimeout(t); }
}
const cget = (k, ttl, st = sessionStorage) => { try { const c = JSON.parse(st.getItem(k)); if (c && Date.now() - c.t < ttl) return c.d; } catch { /* none */ } return null; };
const cset = (k, d, st = sessionStorage) => { try { st.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch { /* full */ } };
export const slug = t => encodeURIComponent(t.replace(/ /g, '_'));
export const mvpath = t => `/movies/${slug(t)}`;
export const clean = t => t.replace(/ \((\d{4} )?(American )?(animated )?film\)$/i, '');

const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
// Parse one year's release tables. Month and day cells span several rows (rowspan), so we carry them down.
function parseYear(html, year) {
  const d = new DOMParser().parseFromString(html, 'text/html'), out = [];
  for (const t of d.querySelectorAll('table.wikitable')) {
    if (!/Opening/i.test(t.querySelector('tr')?.textContent || '')) continue;
    let month = null, mLeft = 0, day = null, dLeft = 0;
    for (const tr of [...t.querySelectorAll('tr')].slice(1)) {
      const cells = [...tr.children]; let i = 0;
      if (mLeft <= 0 && cells[i]) { const m = MONTHS.findIndex(x => cells[i].textContent.trim().toUpperCase().startsWith(x)); if (m >= 0) { month = m; mLeft = +(cells[i].getAttribute('rowspan') || 1); i++; } }
      if (dLeft <= 0 && cells[i] && /^\d{1,2}$/.test(cells[i].textContent.trim())) { day = +cells[i].textContent.trim(); dLeft = +(cells[i].getAttribute('rowspan') || 1); i++; }
      const tc = cells[i], a = tc?.querySelector('a[href^="./"]') || tc?.querySelector('a');
      const name = tc?.textContent.trim().replace(/\[.*?\]/g, '');
      mLeft--; dLeft--;
      if (!name || month == null || day == null) continue;
      const page = a && !a.classList.contains('new') ? decodeURIComponent(a.getAttribute('href').replace(/^\.\/|^\/wiki\//, '')).replace(/_/g, ' ').split('#')[0] : null;
      const base = x => x.toLowerCase().replace(/ \(.*\)$/, '').replace(/[^a-z0-9]/g, '');
      const ok = page && (base(page).startsWith(base(name)) || base(name).startsWith(base(page)));
      out.push({ t: name, page: ok ? page : null, date: `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`, by: cells[i + 1]?.textContent.trim().replace(/\[.*?\]/g, '').slice(0, 80) || '' });
    }
  }
  return out;
}
async function year(y) {
  const k = 'mvy:' + y, hit = cget(k, 6 * 36e5, localStorage); if (hit) return hit;
  const j = await get(`${W}action=parse&page=List_of_American_films_of_${y}&prop=text&disabletoc=1&disableeditsection=1`, 15000);
  const d = parseYear(j.parse.text, y);
  if (d.length < 20) throw new Error('parse failed');
  cset(k, d, localStorage); return d;
}
// Add posters + short descriptions for up to 50 pages per request.
export async function decorate(items) {
  const pages = [...new Set(items.map(x => x.page).filter(Boolean))], info = {};
  for (let i = 0; i < pages.length; i += 50) {
    try {
      const j = await get(W + new URLSearchParams({ action: 'query', titles: pages.slice(i, i + 50).join('|'), redirects: 1, prop: 'pageimages|description', piprop: 'thumbnail', pithumbsize: 400, pilicense: 'any', pilimit: 50 }));
      const red = Object.fromEntries((j.query.redirects || []).concat(j.query.normalized || []).map(r => [r.to, r.from]));
      for (const p of j.query.pages || []) { const from = red[p.title] || p.title; info[from] = info[p.title] = { img: p.thumbnail?.source || null, desc: p.description || '', title: p.title }; }
    } catch { /* posters are optional */ }
  }
  return items.map(x => ({ ...x, ...(x.page && info[x.page] ? { img: info[x.page].img, desc: info[x.page].desc, page: info[x.page].title } : {}) }));
}
// Release schedule from today (or `past` days ago) onwards. Returns { items, src }.
export async function schedule({ past = 0 } = {}) {
  const now = new Date(), y = now.getFullYear(), from = new Date(now - past * 864e5).toISOString().slice(0, 10);
  let all = [], src = 'live';
  for (const yy of [y - (past && now.getMonth() < 2 ? 1 : 0), y, y + 1].filter((v, i, a) => a.indexOf(v) === i)) { try { all = all.concat(await year(yy)); } catch { /* next */ } }
  if (!all.length) { all = SNAP; src = 'saved'; }
  return { items: all.filter(x => x.date >= from).sort((a, b) => a.date.localeCompare(b.date)), src };
}

export const LISTS = {
  marvel: { label: 'Marvel', cat: 'Films based on Marvel Comics', color: '#e23636' },
  dc: { label: 'DC', cat: 'Films based on DC Comics', color: '#0476f2' },
  animated: { label: 'Animated', cat: 'American animated feature films', color: '#f2a516' }
};
// Category lists and search, 40 per page.
export async function films({ list, q = '', offset = 0 }) {
  const ck = `mvl:${list}:${q}:${offset}`, hit = cget(ck, 36e5); if (hit) return hit;
  const L = LISTS[list], s = `${L ? `deepcat:"${L.cat}" ` : ''}hastemplate:"Infobox film" ${q}`.trim();
  const j = await get(W + new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: s, gsrlimit: 40, gsroffset: offset, ...(q ? {} : { gsrsort: 'incoming_links_desc' }), gsrnamespace: 0,
    prop: 'pageimages|description', piprop: 'thumbnail', pithumbsize: 400, pilicense: 'any', pilimit: 40 }));
  const items = Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).filter(p => !/^List of|film series\)?$/i.test(p.title))
    .map(p => ({ t: p.title, page: p.title, img: p.thumbnail?.source || null, desc: p.description || '' }));
  const d = { items, next: j.continue?.gsroffset ?? null }; cset(ck, d); return d;
}

// Movie page data.
export async function movie(page) {
  const k = 'mv:' + page, hit = cget(k, 864e5, localStorage); if (hit) return hit;
  const s = await get(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug(page)}`);
  const d = { title: s.title, desc: s.description || '', text: s.extract, img: s.originalimage?.source || s.thumbnail?.source || null, url: s.content_urls?.desktop?.page, qid: s.wikibase_item };
  try { Object.assign(d, await facts(d.qid)); } catch { /* facts are optional */ }
  cset(k, d, localStorage); return d;
}
async function facts(qid) {
  if (!qid) return {};
  const q = `SELECT (MIN(?d) AS ?date) (SAMPLE(?yt) AS ?trailer) (SAMPLE(?rt) AS ?runtime) (GROUP_CONCAT(DISTINCT ?dl; separator=", ") AS ?dir) (GROUP_CONCAT(DISTINCT ?gl; separator=", ") AS ?genres) WHERE {
    OPTIONAL { wd:${qid} wdt:P577 ?d } OPTIONAL { wd:${qid} wdt:P1651 ?yt } OPTIONAL { wd:${qid} wdt:P2047 ?rt }
    OPTIONAL { wd:${qid} wdt:P57 ?di . ?di rdfs:label ?dl FILTER(lang(?dl)='en') }
    OPTIONAL { wd:${qid} wdt:P136 ?g . ?g rdfs:label ?gl FILTER(lang(?gl)='en') } }`;
  const j = await get('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), 12000);
  const b = j.results.bindings[0] || {};
  return { date: b.date?.value?.slice(0, 10) || null, trailer: b.trailer?.value || null, runtime: b.runtime ? Math.round(+b.runtime.value) : null, director: b.dir?.value || '', genres: (b.genres?.value || '').split(', ').filter(Boolean).slice(0, 4) };
}
export const watchUrl = t => `https://www.justwatch.com/in/search?q=${encodeURIComponent(clean(t))}`;
export const fmtDate = (d, opt = { day: 'numeric', month: 'short', year: 'numeric' }) => d ? new Date(d + 'T00:00:00').toLocaleDateString(undefined, opt) : '';

// Official streaming services (India first). Each link opens that service's own search for the title
// (checked December 2026); they do not confirm availability, JustWatch shows that.
export const services = (title) => { const t = clean(title), e = encodeURIComponent(t); return [
  { n: 'Netflix', a: 'Subscription', bc: '#e50914', href: `https://www.netflix.com/search?q=${e}` },
  { n: 'Prime Video', a: 'Included with Amazon Prime, or rent and buy', bc: '#00a8e1', href: `https://www.primevideo.com/search?phrase=${e}` },
  { n: 'JioHotstar', a: 'Subscription; Disney, Marvel, HBO and more in India', bc: '#1f80e0', href: `https://www.hotstar.com/in/explore?search_query=${e}` },
  { n: 'ZEE5', a: 'Subscription, some free titles', bc: '#8230c6', href: `https://www.zee5.com/search?q=${e}` },
  { n: 'SonyLIV', a: 'Subscription, some free titles', bc: '#f5a623', href: `https://www.sonyliv.com/search?q=${e}` },
  { n: 'Apple TV', a: 'Subscription, rent or buy', bc: '#a2aaad', href: `https://tv.apple.com/in/search?term=${e}` },
  { n: 'Amazon MX Player', a: 'Free with ads: browse free movies and shows', bc: '#2f6bff', free: true, go: 'Open', href: 'https://www.mxplayer.in/' },
  { n: 'YouTube Movies', a: 'Rent or buy; some films free with ads', bc: '#ff0000', free: true, href: `https://www.youtube.com/results?search_query=${encodeURIComponent(t + ' full movie official')}` }
]; };

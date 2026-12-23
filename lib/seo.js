// Shared SEO helpers for Cloudflare Pages Functions (free tier).
import { COMICS, CATS } from '../src/comicdb.js';
import { SERIES } from '../src/library.js';
import { seoFor } from '../src/seo-content.js';

export const SITE = 'https://animelive.cc';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const cut = (s, n) => { s = strip(s); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };

async function cached(key, ttl, fn) {
  const cache = caches.default, req = new Request('https://seo-cache.animelive.cc/' + encodeURIComponent(key));
  const hit = await cache.match(req); if (hit) return hit.json();
  const d = await fn();
  if (d) await cache.put(req, new Response(JSON.stringify(d), { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${ttl}` } }));
  return d;
}
export async function anilist(query, variables) {
  const r = await fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query, variables }) });
  if (!r.ok) throw new Error('anilist ' + r.status);
  return (await r.json()).data;
}
// Backup when AniList refuses Cloudflare's servers: Kitsu, matched by the same AniList number.
const KITSU = 'https://kitsu.app/api/edge';
const kget = async u => { const r = await fetch(KITSU + u, { headers: { Accept: 'application/vnd.api+json', 'User-Agent': 'AnimeLive/1.0 (https://animelive.cc)' } }); if (!r.ok) throw new Error('kitsu ' + r.status); return r.json(); };
export async function kitsuMedia(type, id) {
  const j = await kget(`/mappings?filter[externalSite]=anilist/${type.toLowerCase()}&filter[externalId]=${id}&include=item`);
  const a = j.included?.[0]?.attributes; if (!a) return null;
  const F = { TV: 'TV', movie: 'MOVIE', OVA: 'OVA', ONA: 'ONA', special: 'SPECIAL', music: 'MUSIC', manga: 'MANGA', manhwa: 'MANGA', manhua: 'MANGA', novel: 'NOVEL', oneshot: 'ONE_SHOT' };
  return { id, type, format: F[a.subtype] || a.subtype?.toUpperCase(), title: { english: a.titles?.en || a.canonicalTitle, romaji: a.titles?.en_jp || a.canonicalTitle, native: a.titles?.ja_jp }, description: a.synopsis,
    coverImage: { extraLarge: a.posterImage?.large || a.posterImage?.original }, bannerImage: a.coverImage?.large, genres: [], averageScore: a.averageRating ? Math.round(+a.averageRating) : null,
    episodes: a.episodeCount, chapters: a.chapterCount, status: a.status, startDate: { year: a.startDate ? +a.startDate.slice(0, 4) : null }, isAdult: !!a.nsfw, studios: { nodes: [] } };
}
export async function kitsuTop(type, n) {
  const t = type.toLowerCase(), pages = Array.from({ length: Math.ceil(n / 20) }, (_, i) => i * 20);
  const res = await Promise.all(pages.map(o => kget(`/${t}?sort=popularityRank&page[limit]=20&page[offset]=${o}&fields[${t}]=canonicalTitle,mappings&include=mappings&fields[mappings]=externalSite,externalId`).catch(() => null)));
  return res.flatMap(j => (j?.included || []).filter(m => m.attributes.externalSite === `anilist/${t}`).map(m => +m.attributes.externalId)).filter(Boolean);
}
async function wiki(title) {
  const r = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title.replace(/ /g, '_')), { headers: { 'User-Agent': 'AnimeLive/1.0 (https://animelive.cc)' } });
  if (!r.ok) throw new Error('wiki ' + r.status);
  return r.json();
}
const crumbs = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })) });

// Linked structured data on every page (like a full schema.org graph): the website, the organisation, this page,
// its breadcrumb trail and the main site sections, all joined by @id.
const NAV = [['/', 'Anime Schedule Today'], ['/watch-free', 'Watch Anime Free in Hindi'], ['/cartoons', 'Cartoons in Hindi'], ['/vlogs', 'Top YouTube Vloggers'], ['/manga', 'Manga & Manhwa'],
  ['/comics', 'Marvel & DC Comics'], ['/read', 'Read Comics Free'], ['/movies', 'Upcoming Hollywood Movies'], ['/countdown', 'Anime Countdown'], ['/quiz', 'Anime Quiz'], ['/about', 'About & Contact']];
export function graph(path, meta) {
  const url = SITE + (path === '/' ? '/' : path), img = meta.img || SITE + '/og-image.jpg';
  const site = { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'AnimeLive', alternateName: ['Anime Live', 'animelive.cc'], inLanguage: 'en-IN',
    publisher: { '@id': SITE + '/#organization' }, potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: SITE + '/search?q={search_term_string}' }, 'query-input': 'required name=search_term_string' } };
  const org = { '@type': 'Organization', '@id': SITE + '/#organization', name: 'AnimeLive', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/icon-512.png', width: 512, height: 512 }, image: SITE + '/og-image.jpg', email: 'cheeku99918@gmail.com' };
  const extra = meta.ld.filter(x => !['Organization', 'BreadcrumbList'].includes(x['@type']));
  const bc = meta.ld.find(x => x['@type'] === 'BreadcrumbList');
  const main = extra.find(x => /Movie|TVSeries|Book|ComicSeries|CollectionPage/.test(x['@type']));
  const page = { '@type': 'WebPage', '@id': url + '#webpage', url, name: meta.title, description: meta.desc, isPartOf: { '@id': SITE + '/#website' }, inLanguage: 'en-IN',
    primaryImageOfPage: { '@type': 'ImageObject', url: img }, ...(bc ? { breadcrumb: { '@id': url + '#breadcrumb' } } : {}), ...(main ? { about: { '@id': url + '#main' } } : {}) };
  const nav = { '@type': 'ItemList', '@id': SITE + '/#navigation', name: 'AnimeLive sections', itemListElement: NAV.map(([p, n], i) => {
    const sd = seoFor(p); return { '@type': 'SiteNavigationElement', '@id': SITE + '/#nav-' + (p === '/' ? 'home' : p.slice(1)), position: i + 1, name: n, description: sd?.d, url: SITE + (p === '/' ? '/' : p) }; }) };
  const rest = extra.map(x => x === main ? { ...x, '@id': url + '#main', url } : x['@type'] === 'FAQPage' ? { ...x, '@id': url + '#faq' } : x);
  return { '@context': 'https://schema.org', '@graph': [site, org, page, ...(bc ? [{ ...bc, '@id': url + '#breadcrumb' }] : []), nav, ...rest] };
}

// Fixed pages: title, description, keywords, intro and common questions (shared with the site: src/seo-content.js).
const LINKS = [['/', 'Anime schedule'], ['/watch-free', 'Watch anime free in Hindi'], ['/cartoons', 'Cartoons in Hindi'], ['/vlogs', 'Top YouTube vloggers'], ['/manga', 'Manga'], ['/comics', 'Comics'], ['/read', 'Read comics free'], ['/movies', 'Upcoming movies'], ['/countdown', 'Anime countdown'], ['/sections', 'All sections']];
const linksHtml = () => `<p>${LINKS.map(([u, l]) => `<a href="${u}">${esc(l)}</a>`).join(' · ')}</p>`;
const faqLd = q => q?.length ? [{ '@type': 'FAQPage', mainEntity: q.map(([n, a]) => ({ '@type': 'Question', name: n, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [];
function staticMeta(path, s) {
  const name = path === '/' ? null : s.h;
  const body = `${s.p.map(x => `<p>${esc(x)}</p>`).join('')}${s.q?.length ? `<h2>Common questions</h2>${s.q.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}` : ''}${linksHtml()}`;
  const ld = [crumbs([['Home', '/'], ...(path.startsWith('/vlogs/') ? [['Vlogs', '/vlogs']] : []), ...(name ? [[name, path]] : [])]), ...faqLd(s.q)];
  if (path.startsWith('/vlogs')) ld.push({ '@type': 'CollectionPage', name: s.h, about: 'YouTube vlogs' });
  return { title: s.t, desc: s.d, k: s.k, h1: s.h, body, ld, noindex: !!s.noindex };
}
const AQ = `query($id:Int,$t:MediaType){Media(id:$id,type:$t){id type format title{romaji english native} description(asHtml:false) coverImage{extraLarge} bannerImage genres averageScore episodes chapters status startDate{year month day} isAdult studios(isMain:true){nodes{name}}}}`;

// Returns { title, desc, img, h1, body (html), ld (array), canonical } or null.
export async function pageMeta(path) {
  const st = seoFor(path); if (st) return staticMeta(path, st);
  let m;
  if ((m = path.match(/^\/(anime|manga)\/(\d+)$/))) {
    const type = m[1].toUpperCase(), id = +m[2];
    const x = await cached('al:' + type + id, 86400, async () => { try { return (await anilist(AQ, { id, t: type })).Media; } catch { return kitsuMedia(type, id); } });
    if (!x || x.isAdult) return null;
    const name = x.title.english || x.title.romaji, isA = type === 'ANIME', y = x.startDate?.year;
    const title = isA ? `${name} – Where to Watch, Episodes, Release & Characters | AnimeLive` : `${name} Manga – Where to Read, Chapters & Characters | AnimeLive`;
    const desc = cut(`${name}${y ? ` (${y})` : ''}: ${strip(x.description)}`, 158);
    const facts = [['Format', x.format], ['Year', y], [isA ? 'Episodes' : 'Chapters', isA ? x.episodes : x.chapters], ['Score', x.averageScore ? x.averageScore + '%' : null], ['Genres', (x.genres || []).join(', ')], ['Studio', x.studios?.nodes?.[0]?.name]].filter(f => f[1]);
    const ld = [crumbs([['Home', '/'], [isA ? 'Anime' : 'Manga', isA ? '/' : '/manga'], [name, path]]),
      isA ? { '@type': x.format === 'MOVIE' ? 'Movie' : 'TVSeries', name, alternateName: [x.title.romaji, x.title.native].filter(Boolean), description: cut(x.description, 300), image: x.coverImage?.extraLarge, genre: x.genres, ...(x.format !== 'MOVIE' && x.episodes ? { numberOfEpisodes: x.episodes } : {}), ...(y ? { datePublished: String(y) } : {}), ...(x.averageScore ? { aggregateRating: undefined } : {}) }
        : { '@type': 'Book', bookFormat: 'GraphicNovel', genre: ['Manga', ...(x.genres || [])], name, alternateName: [x.title.romaji, x.title.native].filter(Boolean), description: cut(x.description, 300), image: x.coverImage?.extraLarge }];
    const k = isA ? [name, `${name} hindi dubbed`, `${name} hindi dubbed where to watch`, `${name} hindi dubbed release date`, `${name} hindi me kaha dekhe`, `watch ${name} online`, `${name} episodes`, `${name} next episode`, `${name} release date in india`, `${name} season`, x.title.romaji, ...(x.genres || []).map(g => g.toLowerCase() + ' anime')] : [`${name} manga`, `read ${name}`, `${name} chapters`, x.title.romaji, ...(x.genres || []).map(g => g.toLowerCase() + ' manga')];
    return { title, desc, k, img: x.coverImage?.extraLarge, h1: name, ld,
      body: `<p>${esc(cut(x.description, 600))}</p><ul>${facts.map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join('')}</ul><p>${isA ? 'See where to watch ' + esc(name) + ' legally in Hindi and English, the next episode countdown and characters.' : 'See official places to read ' + esc(name) + ', chapters and characters.'}</p>` };
  }
  if ((m = path.match(/^\/movies\/(.+)$/))) {
    const t = decodeURIComponent(m[1]).replace(/_/g, ' '), s = await cached('wk:' + t, 86400, () => wiki(t));
    const name = s.title.replace(/ \((\d{4} )?(American )?(animated )?film\)$/i, '');
    return { title: `${name} – Release Date, Trailer & Where to Watch | AnimeLive`, desc: cut(s.extract, 158), k: [name, `${name} release date`, `${name} release date in india`, `${name} trailer`, `${name} ott release date`, `${name} where to watch`, `${name} hindi`, `${name} cast`], img: s.originalimage?.source || s.thumbnail?.source, h1: name,
      body: `<p>${esc(s.extract)}</p><p>Find the trailer, release date and where to watch ${esc(name)} on Netflix, Prime Video, JioHotstar, ZEE5 and more.</p>`,
      ld: [crumbs([['Home', '/'], ['Movies', '/movies'], [name, path]]), { '@type': 'Movie', name, description: cut(s.extract, 300), image: s.originalimage?.source || s.thumbnail?.source }] };
  }
  if ((m = path.match(/^\/comics\/w\/(\w+)\/(.+)$/)) || (m = path.match(/^\/comics\/([\w-]+)$/))) {
    const cur = m.length === 2 ? COMICS.find(c => c.slug === m[1]) : null;
    if (m.length === 2 && !cur) return null;
    const t = cur ? cur.wiki : decodeURIComponent(m[2]), pub = cur ? (cur.pub || cur.p) : CATS[m[1]]?.name;
    const s = await cached('wk:' + t, 86400, () => wiki(t)), name = cur ? cur.t : s.title.replace(/ \(.*\)$/, '');
    return { title: `${name} Comics – Story, Where to Read & Watch | AnimeLive`, desc: cut(s.extract, 158), k: [`${name} comics`, `read ${name} comics`, `${name} story`, `${name} movie`, ...(pub ? [`${String(pub).toLowerCase()} comics`] : [])], img: s.originalimage?.source || s.thumbnail?.source, h1: name,
      body: `<p>${esc(s.extract)}</p><p>Where to read ${esc(name)} officially${pub ? ' (' + esc(pub) + ')' : ''}, and its animated and live-action adaptations.</p>`,
      ld: [crumbs([['Home', '/'], ['Comics', '/comics'], [name, path]]), { '@type': 'ComicSeries', name, description: cut(s.extract, 300), image: s.originalimage?.source || s.thumbnail?.source, ...(pub ? { publisher: { '@type': 'Organization', name: String(pub) } } : {}) }] };
  }
  if ((m = path.match(/^\/cartoons\/(\d+)$/))) {
    const x = await cached('tvm:' + m[1], 86400, async () => { const r = await fetch('https://api.tvmaze.com/shows/' + m[1]); if (!r.ok) throw new Error('tvmaze'); return r.json(); });
    const name = x.name, desc = cut(`${name}: ${strip(x.summary)}`, 158), img = x.image?.original;
    return { title: `${name} – All Episodes, Seasons & Where to Watch | AnimeLive`, desc, img, h1: name, k: [name, `${name} cartoon`, `${name} cartoon video`, `${name} ka cartoon`, `${name} in hindi`, `${name} cartoon in hindi`, `${name} all episodes`, `${name} new episode`, `${name} movie in hindi`],
      body: `<p>${esc(strip(x.summary))}</p><p>All seasons and episodes of ${esc(name)}${x.network?.name ? ' (' + esc(x.network.name) + ')' : ''}, upcoming episodes and free official videos.</p>`,
      ld: [crumbs([['Home', '/'], ['Cartoons', '/cartoons'], [name, path]]), { '@type': 'TVSeries', name, description: cut(x.summary, 300), image: img, genre: x.genres, ...(x.premiered ? { datePublished: x.premiered } : {}) }] };
  }
  if ((m = path.match(/^\/read\/s\/([\w-]+)(\/.+)?$/))) {
    const s = SERIES.find(x => x.slug === m[1]); if (!s) return null;
    const title = m[2] ? `${s.title} – Read Free Online | AnimeLive` : `${s.title} Comics (${s.years}) – Read Free Online | AnimeLive`;
    return { title, desc: cut(`Read ${s.title} (${s.pub}, ${s.years}) free online, page by page. ${s.blurb}`, 158), h1: s.title, body: `<p>${esc(s.blurb)}</p><p>Public domain comic, free to read on AnimeLive.</p>`,
      ld: [crumbs([['Home', '/'], ['Free comics', '/read'], [s.title, '/read/s/' + s.slug]])] };
  }
  if ((m = path.match(/^\/(genre|manga\/genre)\/(.+)$/))) {
    const g = decodeURIComponent(m[2]), isM = m[1] !== 'genre';
    const w = isM ? 'manga' : 'anime', gl = g.toLowerCase();
    return { k: [`${gl} ${w}`, `best ${gl} ${w}`, `top ${gl} ${w}`, `${gl} ${w} list`, `${gl} ${w} in hindi`], title: `Best ${g} ${isM ? 'Manga' : 'Anime'} – Top ${g} ${isM ? 'Manga' : 'Anime'} List | AnimeLive`, desc: `The best ${g.toLowerCase()} ${isM ? 'manga' : 'anime'}: popular and top-rated ${g.toLowerCase()} titles with ${isM ? 'where to read' : 'where to watch'} in Hindi and English.`, h1: `${g} ${isM ? 'manga' : 'anime'}`, body: '', ld: [crumbs([['Home', '/'], [`${g} ${isM ? 'manga' : 'anime'}`, path]])] };
  }
  return null;
}

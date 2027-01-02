// Shared SEO helpers for Cloudflare Pages Functions (free tier).
import { COMICS, CATS } from '../src/comicdb.js';
import { SERIES } from '../src/library.js';
import { seoFor } from '../src/seo-content.js';
import { AUTHOR_NAME, GUIDES, guide, guideHtml, next, niceDate } from '../src/guides.js';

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
// Full details from Kitsu (genres, status, dates, official streaming sites, related titles) for rich, unique pages.
const KCAT = { 'Sci-Fi': 'science-fiction', 'Slice of Life': 'slice-of-life' };
export const kcat = g => KCAT[g] || g.toLowerCase().replace(/\s+/g, '-');
const alOf = (inc, item, t) => { const ids = (item.relationships?.mappings?.data || []).map(x => x.id); const m = inc.find(x => x.type === 'mappings' && ids.includes(x.id) && x.attributes.externalSite === `anilist/${t}`); return m ? +m.attributes.externalId : null; };
export async function kitsuFull(type, id) {
  const t = type.toLowerCase();
  const map = await kget(`/mappings?filter[externalSite]=anilist/${t}&filter[externalId]=${id}&include=item`);
  const item = map.included?.[0]; if (!item) return null;
  const d = await kget(`/${item.type}/${item.id}?include=categories,mediaRelationships.destination${item.type === 'anime' ? ',streamingLinks.streamer' : ''}`);
  const a = d.data.attributes, inc = d.included || [];
  const streamer = sid => inc.find(x => x.type === 'streamers' && x.id === sid)?.attributes.siteName;
  const streams = inc.filter(x => x.type === 'streamingLinks').map(x => ({ site: streamer(x.relationships?.streamer?.data?.id), url: x.attributes.url, dubs: x.attributes.dubs || [], subs: x.attributes.subs || [] })).filter(x => x.site && /^https?:\/\//.test(x.url));
  const rels = inc.filter(x => x.type === 'mediaRelationships').map(x => ({ role: x.attributes.role, kt: x.relationships.destination.data?.type, kid: x.relationships.destination.data?.id }));
  const related = [];
  for (const kt of ['anime', 'manga']) { // AniList numbers for related titles, so the pages can link to each other
    const ids = rels.filter(r => r.kt === kt).map(r => r.kid).slice(0, 12); if (!ids.length) continue;
    try { const j = await kget(`/${kt}?filter[id]=${ids.join(',')}&include=mappings&fields[${kt}]=canonicalTitle,titles,startDate,subtype,mappings&fields[mappings]=externalSite,externalId`);
      for (const x of j.data) { const al = alOf(j.included || [], x, kt); const r = rels.find(r => r.kt === kt && r.kid === x.id);
        if (al) related.push({ type: kt, id: al, title: x.attributes.titles?.en || x.attributes.canonicalTitle, year: x.attributes.startDate?.slice(0, 4), role: r?.role }); } } catch {}
  }
  const F = { TV: 'TV', movie: 'MOVIE', OVA: 'OVA', ONA: 'ONA', special: 'SPECIAL', music: 'MUSIC', manga: 'MANGA', manhwa: 'MANHWA', manhua: 'MANHUA', novel: 'NOVEL', oneshot: 'ONE_SHOT' };
  return { id, type, nsfw: !!a.nsfw, name: a.titles?.en || a.canonicalTitle, romaji: a.titles?.en_jp || a.canonicalTitle, native: a.titles?.ja_jp, synopsis: a.synopsis || a.description || '',
    format: F[a.subtype] || a.subtype?.toUpperCase(), status: a.status, start: a.startDate, end: a.endDate, next: a.nextRelease, episodes: a.episodeCount, chapters: a.chapterCount, volumes: a.volumeCount,
    epLen: a.episodeLength, age: a.ageRatingGuide || a.ageRating, pop: a.popularityRank, rank: a.ratingRank, score: a.averageRating ? Math.round(+a.averageRating) : null, yt: a.youtubeVideoId,
    poster: a.posterImage?.large || a.posterImage?.original, banner: a.coverImage?.large, serial: a.serialization,
    cats: inc.filter(x => x.type === 'categories').map(x => x.attributes.title).slice(0, 10), streams, related };
}
// Most popular titles in a genre (with AniList numbers), for real content on genre pages.
export async function kitsuGenre(type, genre, n = 24) {
  const t = type.toLowerCase();
  const j = await kget(`/${t}?filter[categories]=${encodeURIComponent(kcat(genre))}&sort=popularityRank&page[limit]=20&include=mappings&fields[${t}]=canonicalTitle,titles,synopsis,startDate,subtype,${t === 'anime' ? 'episodeCount' : 'chapterCount'},averageRating,mappings&fields[mappings]=externalSite,externalId`);
  let list = j.data, inc = j.included || [];
  if (n > 20) { try { const k = await kget(`/${t}?filter[categories]=${encodeURIComponent(kcat(genre))}&sort=popularityRank&page[limit]=20&page[offset]=20&include=mappings&fields[${t}]=canonicalTitle,titles,synopsis,startDate,subtype,${t === 'anime' ? 'episodeCount' : 'chapterCount'},averageRating,mappings&fields[mappings]=externalSite,externalId`); list = list.concat(k.data); inc = inc.concat(k.included || []); } catch {} }
  return list.map(x => ({ id: alOf(inc, x, t), title: x.attributes.titles?.en || x.attributes.canonicalTitle, year: x.attributes.startDate?.slice(0, 4), sub: x.attributes.subtype, eps: x.attributes.episodeCount, ch: x.attributes.chapterCount, score: x.attributes.averageRating ? Math.round(+x.attributes.averageRating) : null, syn: x.attributes.synopsis }))
    .filter(x => x.id).slice(0, n);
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
  ['/comics', 'Marvel & DC Comics'], ['/read', 'Read Comics Free'], ['/movies', 'Upcoming Hollywood Movies'], ['/schedule', 'Anime Schedule'], ['/countdown', 'Anime Countdown'], ['/games', 'Free Games'], ['/quiz', 'Anime Quiz'], ['/about', 'About & Contact']];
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
const LINKS = [['/schedule', 'Anime schedule today'], ['/watch-free', 'Watch anime free in Hindi'], ['/cartoons', 'Cartoons in Hindi'], ['/vlogs', 'Top YouTube vloggers'], ['/manga', 'Manga'], ['/comics', 'Comics'], ['/read', 'Read comics free'], ['/movies', 'Upcoming movies'], ['/countdown', 'Anime countdown'], ['/sections', 'All sections']];
const linksHtml = () => `<p>${LINKS.map(([u, l]) => `<a href="${u}">${esc(l)}</a>`).join(' · ')}</p>`;
const faqLd = q => q?.length ? [{ '@type': 'FAQPage', mainEntity: q.map(([n, a]) => ({ '@type': 'Question', name: n, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [];
// ---- Anime timetable for the page text (TVmaze; AniList blocks Cloudflare's servers). Times in Indian time.
const IST = 'Asia/Kolkata', istDay = t => new Date(t).toLocaleDateString('en-CA', { timeZone: IST });
const istTime = t => new Date(t).toLocaleTimeString('en-IN', { timeZone: IST, hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
const longDay = d => new Date(d + 'T06:00:00Z').toLocaleDateString('en-IN', { timeZone: IST, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const norm = t => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
async function airingIds() { // title -> AniList number for shows airing now, so the timetable links to their pages
  const map = {};
  const pages = await Promise.allSettled([0, 20, 40, 60, 80].map(o => kget(`/anime?filter[status]=current&sort=popularityRank&page[limit]=20&page[offset]=${o}&include=mappings&fields[anime]=canonicalTitle,titles,mappings&fields[mappings]=externalSite,externalId`)));
  for (const p of pages) if (p.status === 'fulfilled') for (const x of p.value.data) { const id = alOf(p.value.included || [], x, 'anime'); if (id) for (const t of [x.attributes.canonicalTitle, ...Object.values(x.attributes.titles || {})]) if (t) map[norm(t)] = id; }
  return map;
}
export async function animeWeek() {
  const start = istDay(Date.now());
  return cached('week:' + start, 10800, async () => {
    const dates = [...Array(8)].map((_, i) => istDay(Date.parse(start + 'T06:00:00Z') + i * 864e5));
    const [ids, ...days] = await Promise.all([airingIds().catch(() => ({})), ...dates.map(async d => { const r = await fetch(`https://api.tvmaze.com/schedule?country=JP&date=${d}`, { headers: { 'User-Agent': 'AnimeLive (https://animelive.cc)' } }); if (!r.ok) throw new Error('tvmaze ' + r.status); return r.json(); })]);
    const by = Object.fromEntries(dates.slice(0, 7).map(d => [d, []])), seen = new Set();
    for (const e of days.flat()) { const s = e.show; if (!s || !e.airstamp || s.language !== 'Japanese' || !(s.type === 'Animation' || s.genres?.includes('Anime')) || s.genres?.includes('Adult')) continue;
      const d = istDay(e.airstamp), k = s.id + e.airstamp; if (!by[d] || seen.has(k)) continue; seen.add(k);
      by[d].push({ t: e.airstamp, n: s.name, s: e.season, e: e.number, ch: s.network?.name || s.webChannel?.name, id: ids[norm(s.name)] || null }); }
    for (const d in by) by[d].sort((a, b) => a.t.localeCompare(b.t));
    return Object.values(by).some(l => l.length) ? by : null;
  });
}
const epLine = x => `<li><b>${istTime(x.t)}</b> – ${x.id ? `<a href="/anime/${x.id}">${esc(x.n)}</a>` : esc(x.n)}${x.e ? `, ${x.s > 1 ? `season ${x.s} ` : ''}episode ${x.e}` : ''}${x.ch ? ` (${esc(x.ch)})` : ''}</li>`;
const CREDIT = '<p>TV times from <a href="https://www.tvmaze.com" rel="nofollow noopener">TVmaze</a>. Streaming sites can add episodes later than TV.</p>';
async function withWeek(path, meta) {
  const wk = await Promise.race([animeWeek().catch(() => null), new Promise(r => setTimeout(() => r(null), path === '/' ? 1800 : 3500))]);
  if (!wk) return meta;
  const [today, list] = Object.entries(wk)[0], names = [...new Set(list.map(x => x.n))];
  if (path === '/') return { ...meta, body: `${list.length ? `<h2>Anime airing today, ${esc(longDay(today))}</h2><ul>${list.map(epLine).join('')}</ul>` : ''}<p><a href="/schedule">See the full anime schedule for this week</a></p>${meta.body}` };
  const q = [[`What anime is airing today?`, names.length ? `Anime on Japanese TV today, ${longDay(today)}: ${names.join(', ')}.` : `No new episodes are listed for today, ${longDay(today)}. See the rest of the week above.`]];
  return { ...meta, desc: names.length ? cut(`Anime airing today, ${longDay(today)}: ${names.slice(0, 4).join(', ')}. Episode release times for every day this week in Indian time (IST).`, 158) : meta.desc, ld: [...meta.ld.filter(x => x['@type'] !== 'FAQPage'), ...faqLd([...q, ...(seoFor('/schedule')?.q || [])])],
    body: Object.entries(wk).map(([d, l], i) => `<h2>${i === 0 ? 'Anime schedule today – ' : i === 1 ? 'Tomorrow – ' : ''}${esc(longDay(d))}</h2>${l.length ? `<ul>${l.map(epLine).join('')}</ul>` : '<p>No new episodes listed yet.</p>'}`).join('') + CREDIT + `<h2>${esc(q[0][0])}</h2><p>${esc(q[0][1])}</p>` + meta.body };
}
function staticMeta(path, s) {
  const name = path === '/' ? null : s.h;
  const body = `${s.p.map(x => `<p>${esc(x)}</p>`).join('')}${s.q?.length ? `<h2>Common questions</h2>${s.q.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}` : ''}${linksHtml()}`;
  const ld = [crumbs([['Home', '/'], ...(path.startsWith('/vlogs/') ? [['Vlogs', '/vlogs']] : []), ...(name ? [[name, path]] : [])]), ...faqLd(s.q)];
  if (path.startsWith('/vlogs')) ld.push({ '@type': 'CollectionPage', name: s.h, about: 'YouTube vlogs' });
  return { title: s.t, desc: s.d, k: s.k, h1: s.h, body, ld, noindex: !!s.noindex };
}
const AQ = `query($id:Int,$t:MediaType){Media(id:$id,type:$t){id type format title{romaji english native} description(asHtml:false) coverImage{extraLarge} bannerImage genres averageScore episodes chapters status startDate{year month day} isAdult studios(isMain:true){nodes{name}}}}`;

export const GENRE_LIST = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller', 'Mecha', 'Music'];
const fromAniList = x => x && ({ id: x.id, type: x.type, nsfw: !!x.isAdult, name: x.title.english || x.title.romaji, romaji: x.title.romaji, native: x.title.native, synopsis: strip(x.description), format: x.format,
  status: { FINISHED: 'finished', RELEASING: 'current', NOT_YET_RELEASED: 'upcoming', CANCELLED: 'finished', HIATUS: 'current' }[x.status], start: x.startDate?.year ? [x.startDate.year, x.startDate.month, x.startDate.day].filter(Boolean).map(n => String(n).padStart(2, '0')).join('-') : null,
  episodes: x.episodes, chapters: x.chapters, score: x.averageScore, poster: x.coverImage?.extraLarge, cats: x.genres || [], studio: x.studios?.nodes?.[0]?.name, streams: [], related: [] });
const FMT = { TV: 'TV anime series', MOVIE: 'anime movie', OVA: 'OVA', ONA: 'web anime (ONA)', SPECIAL: 'anime special', MUSIC: 'music video', MANGA: 'manga', MANHWA: 'manhwa (Korean comic)', MANHUA: 'manhua (Chinese comic)', NOVEL: 'light novel', ONE_SHOT: 'one-shot manga' };
const ROLE = { sequel: 'Sequel', prequel: 'Prequel', adaptation: 'Adaptation', side_story: 'Side story', alternative_version: 'Alternative version', spinoff: 'Spin-off', parent_story: 'Main story', summary: 'Summary', full_story: 'Full story', alternative_setting: 'Alternative setting', other: 'Related', character: 'Same characters' };
const fmtDate = d => { if (!d) return ''; const t = new Date(d + (d.length === 10 ? 'T00:00:00Z' : '')); return isNaN(t) ? d : t.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }); };
const LANG = { ja: 'Japanese', en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', es: 'Spanish', pt: 'Portuguese', fr: 'French', de: 'German', ko: 'Korean', zh: 'Chinese' };
const langs = l => [...new Set((l || []).map(c => LANG[c] || c))].join(', ');
export function detailMeta(path, x, isA) {
  const name = x.name, y0 = x.start?.slice(0, 4), y = y0 && !name.includes(y0) ? y0 : null, W = isA ? 'anime' : (x.format === 'MANHWA' ? 'manhwa' : x.format === 'MANHUA' ? 'manhua' : 'manga'), kind = FMT[x.format] || W;
  const st = x.status === 'finished' ? (isA ? 'Finished airing' : 'Completed') : x.status === 'current' ? (isA ? 'Currently airing' : 'Ongoing (publishing)') : /upcoming|unreleased|tba/.test(x.status || '') ? 'Not yet released' : null;
  const genres = (x.cats || []).filter(c => GENRE_LIST.includes(c === 'Science Fiction' ? 'Sci-Fi' : c)).map(c => c === 'Science Fiction' ? 'Sci-Fi' : c);
  const gLink = g => `<a href="/${isA ? 'genre' : 'manga/genre'}/${encodeURIComponent(g)}">${esc(g)}</a>`;
  const hindi = x.streams.filter(s => s.dubs.includes('hi') || s.subs.includes('hi'));
  const syn = cut(x.synopsis, 1100);
  const lead = `${name}${x.native ? ` (${x.native})` : ''} is ${!y0 && /^[aeiou]/i.test(kind) ? 'an' : 'a'} ${y0 ? y0 + ' ' : ''}${kind}${x.studio ? ` by ${x.studio}` : ''}${isA && x.episodes ? ` with ${x.episodes} episode${x.episodes > 1 ? 's' : ''}` : ''}${!isA && x.chapters ? ` with ${x.chapters} chapters` : ''}${st ? `. Status: ${st.toLowerCase()}` : ''}.`;
  const facts = [['English title', x.name], ['Japanese title', x.native], ['Romaji', x.romaji !== x.name ? x.romaji : null], ['Type', kind], [isA ? 'Episodes' : 'Chapters', isA ? x.episodes : x.chapters], ['Volumes', x.volumes],
    ['Episode length', x.epLen ? x.epLen + ' minutes' : null], ['Status', st], [isA ? 'Aired' : 'Published', x.start ? fmtDate(x.start) + (x.end ? ' – ' + fmtDate(x.end) : x.status === 'current' ? ' – now' : '') : null],
    ['Next episode', x.next ? fmtDate(x.next) : null], ['Studio', x.studio], ['Magazine', x.serial], ['Age rating', x.age], ['Fan score', x.score ? x.score + '%' : null],
    ['Popularity', x.pop ? '#' + x.pop + ' most popular' : null], ['Rated', x.rank ? '#' + x.rank + ' highest rated' : null]].filter(f => f[1]);
  const factHtml = facts.map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join('') + (genres.length ? `<li><b>Genres:</b> ${genres.map(gLink).join(', ')}</li>` : (x.cats.length ? `<li><b>Tags:</b> ${esc(x.cats.join(', '))}</li>` : ''));
  const where = x.streams.length ? `<ul>${x.streams.map(s => `<li><a href="${esc(s.url)}" rel="nofollow noopener" target="_blank">${esc(s.site)}</a>${s.dubs.length ? ` – audio: ${esc(langs(s.dubs))}` : ''}${s.subs.length ? `; subtitles: ${esc(langs(s.subs))}` : ''}</li>`).join('')}</ul>`
    : `<p>No official ${isA ? 'streaming' : 'reading'} link is listed for ${esc(name)} yet. ${isA ? 'Check Crunchyroll, Netflix, Prime Video and JioHotstar, or the official Muse India and Ani-One India YouTube channels.' : 'Check official apps like MANGA Plus, Webtoon, Tapas and Kindle.'}</p>`;
  const rel = x.related.slice(0, 14);
  const relHtml = rel.length ? `<h2>${esc(name)}: sequels, prequels and related titles</h2><ul>${rel.map(r => `<li><a href="/${r.type}/${r.id}">${esc(r.title)}</a>${r.year ? ` (${esc(r.year)})` : ''} – ${esc(ROLE[r.role] || 'Related')}${r.type !== (isA ? 'anime' : 'manga') ? (r.type === 'manga' ? ' (manga)' : ' (anime)') : ''}</li>`).join('')}</ul>` : '';
  const adapt = rel.find(r => r.type !== (isA ? 'anime' : 'manga'));
  const q = [];
  if (syn) q.push([`What is ${name} about?`, cut(x.synopsis, 300)]);
  if (isA && x.episodes) q.push([`How many episodes does ${name} have?`, `${name} has ${x.episodes} episode${x.episodes > 1 ? 's' : ''}${x.epLen ? `, each about ${x.epLen} minutes long` : ''}.`]);
  if (!isA && (x.chapters || x.volumes)) q.push([`How many chapters does ${name} have?`, `${name} has ${x.chapters ? x.chapters + ' chapters' : ''}${x.chapters && x.volumes ? ' in ' : ''}${x.volumes ? x.volumes + ' volumes' : ''}${x.status === 'current' ? ' so far, and it is still ongoing' : ''}.`]);
  if (st) q.push([isA ? `Is ${name} finished or still airing?` : `Is ${name} completed?`, `${st}${x.start ? `. It started on ${fmtDate(x.start)}` : ''}${x.end ? ` and ended on ${fmtDate(x.end)}` : ''}${x.next ? `. The next episode is due on ${fmtDate(x.next)}` : ''}.`]);
  q.push([isA ? `Where can I watch ${name} legally?` : `Where can I read ${name} legally?`, x.streams.length ? `${name} is officially available on ${[...new Set(x.streams.map(s => s.site))].join(', ')}.` : `No official ${isA ? 'streaming' : 'reading'} site is listed yet; this page will show it once one is.`]);
  if (isA) q.push([`Is ${name} available in Hindi?`, hindi.length ? `Yes. ${name} has Hindi audio or subtitles on ${[...new Set(hindi.map(s => s.site))].join(', ')}.` : `No official Hindi dub is listed for ${name} yet. Official Hindi dubbed anime usually arrives on Crunchyroll, Netflix, Prime Video, JioHotstar or the Muse India and Ani-One India YouTube channels; free ones are in our Watch free section.`]);
  if (adapt) q.push([isA ? `Is there a ${name} manga?` : `Is there a ${name} anime?`, `Yes: ${adapt.title}${adapt.year ? ` (${adapt.year})` : ''}.`]);
  if (x.age) q.push([`Is ${name} suitable for kids?`, `${name} is rated "${x.age}".`]);
  const title = isA ? `${name}${y ? ` (${y})` : ''} – Where to Watch, Episodes & Release Date | AnimeLive` : `${name} ${W === 'manga' ? 'Manga' : W === 'manhwa' ? 'Manhwa' : 'Manhua'} – Where to Read, Chapters & Story | AnimeLive`;
  const desc = cut(`${name}${y ? ` (${y})` : ''}${isA && x.episodes ? `, ${x.episodes} episodes` : ''}${!isA && x.chapters ? `, ${x.chapters} chapters` : ''}${st ? `, ${st.toLowerCase()}` : ''}: ${x.synopsis}`, 158);
  const k = isA ? [name, `${name} episodes`, `${name} where to watch`, `${name} hindi dub`, `${name} in hindi`, `${name} release date`, `${name} next episode`, `${name} season 2`, `watch ${name} online`, x.romaji, ...genres.map(g => g.toLowerCase() + ' anime')]
    : [`${name} ${W}`, `read ${name}`, `${name} chapters`, `${name} latest chapter`, `${name} ${W} online`, x.romaji, ...genres.map(g => g.toLowerCase() + ' ' + W)];
  const ld = [crumbs([['Home', '/'], [isA ? 'Anime' : 'Manga', isA ? '/' : '/manga'], [name, path]]),
    isA ? { '@type': x.format === 'MOVIE' ? 'Movie' : 'TVSeries', name, alternateName: [x.romaji, x.native].filter(n => n && n !== name), description: cut(x.synopsis, 300), image: x.poster, genre: genres.length ? genres : x.cats,
      ...(x.format !== 'MOVIE' && x.episodes ? { numberOfEpisodes: x.episodes } : {}), ...(x.start ? { startDate: x.start, datePublished: x.start } : {}), ...(x.end ? { endDate: x.end } : {}), ...(x.age ? { contentRating: x.age } : {}), ...(x.studio ? { productionCompany: { '@type': 'Organization', name: x.studio } } : {}) }
      : { '@type': 'Book', bookFormat: 'GraphicNovel', genre: [W, ...genres], name, alternateName: [x.romaji, x.native].filter(n => n && n !== name), description: cut(x.synopsis, 300), image: x.poster, ...(x.start ? { datePublished: x.start } : {}) },
    ...faqLd(q)];
  const body = `<p><b>${esc(lead)}</b></p>${syn ? `<p>${esc(syn)}</p>` : ''}<h2>${esc(name)} – quick facts</h2><ul>${factHtml}</ul>`
    + `<h2>Where to ${isA ? 'watch' : 'read'} ${esc(name)} legally</h2>${where}`
    + (x.yt ? `<p>Official trailer: <a href="https://www.youtube.com/watch?v=${esc(x.yt)}" rel="nofollow noopener" target="_blank">watch on YouTube</a>.</p>` : '')
    + relHtml + `<h2>Common questions about ${esc(name)}</h2>${q.map(([a, b]) => `<h3>${esc(a)}</h3><p>${esc(b)}</p>`).join('')}`
    + (genres.length ? `<p>More ${genres.map(g => `<a href="/${isA ? 'genre' : 'manga/genre'}/${encodeURIComponent(g)}">${esc(g.toLowerCase())} ${W}</a>`).join(' · ')}</p>` : '') + linksHtml();
  return { title, desc, k, img: x.poster, h1: name, ld, body };
}

// Returns { title, desc, img, h1, body (html), ld (array), canonical } or null.
export async function pageMeta(path) {
  const st = seoFor(path); if (st) { const b = staticMeta(path, st); if (path === '/' || path === '/guides') b.body = `<h2>${path === '/' ? 'From our guides' : 'All guides'}</h2>${GUIDES.slice(0, path === '/' ? 6 : 99).map(g => `<h3><a href="/guides/${g.slug}">${esc(g.t)}</a></h3><p>${esc(g.d)}</p>`).join('')}` + b.body; return path === '/' || path === '/schedule' ? withWeek(path, b) : b; }
  let m;
  if ((m = path.match(/^\/guides\/([a-z0-9-]+)$/))) {
    const g = guide(m[1]); if (!g) return { gone: true };
    return { title: g.t + ' | AnimeLive', desc: cut(g.d, 158), k: [], h1: g.t, img: null, body: `<p>By ${esc(AUTHOR_NAME)}, ${niceDate(g.date)}</p>${guideHtml(g)}<h2>Read next</h2><ul>${next(g).map(n => `<li><a href="/guides/${n.slug}">${esc(n.t)}</a></li>`).join('')}</ul>`,
      ld: [crumbs([['Home', '/'], ['Guides', '/guides'], [g.t, path]]), { '@type': 'Article', headline: g.t, description: g.d, datePublished: g.date, dateModified: g.date, inLanguage: 'en-IN', mainEntityOfPage: SITE + path, image: SITE + (g.img || '/og-image.jpg'), author: AUTHOR_NAME === 'AnimeLive' ? { '@id': SITE + '/#organization' } : { '@type': 'Person', name: AUTHOR_NAME, url: SITE + '/about' }, publisher: { '@id': SITE + '/#organization' } }] };
  }
  if ((m = path.match(/^\/(anime|manga)\/(\d+)$/))) {
    const type = m[1].toUpperCase(), id = +m[2], isA = type === 'ANIME';
    let x = null, down = false;
    try { x = await cached('kf:' + type + id, 86400, () => kitsuFull(type, id)); } catch { down = true; }
    if (!x) x = await cached('al:' + type + id, 86400, async () => { try { return fromAniList((await anilist(AQ, { id, t: type })).Media); } catch { return null; } });
    if (!x) return down ? { retry: true } : { soft: true }; // Kitsu down: keep the page as it is; no data anywhere: not for the index
    if (x.nsfw) return { gone: true };
    return detailMeta(path, x, isA);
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
    if (m.length === 2 && !cur) return { gone: true };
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
    const s = SERIES.find(x => x.slug === m[1]); if (!s) return { gone: true };
    const title = m[2] ? `${s.title} – Read Free Online | AnimeLive` : `${s.title} Comics (${s.years}) – Read Free Online | AnimeLive`;
    return { ...(m[2] ? { noindex: true, canonical: '/read/s/' + s.slug } : {}), title, desc: cut(`Read ${s.title} (${s.pub}, ${s.years}) free online, page by page. ${s.blurb}`, 158), h1: s.title, body: `<p>${esc(s.blurb)}</p><p>Public domain comic, free to read on AnimeLive.</p>`,
      ld: [crumbs([['Home', '/'], ['Free comics', '/read'], [s.title, '/read/s/' + s.slug]])] };
  }
  if ((m = path.match(/^\/(genre|manga\/genre)\/(.+)$/))) {
    const g = decodeURIComponent(m[2]), isM = m[1] !== 'genre', w = isM ? 'manga' : 'anime', W = isM ? 'Manga' : 'Anime', gl = g.toLowerCase();
    if (!GENRE_LIST.includes(g)) return { gone: true };
    const list = await cached(`kg:${w}:${g}`, 86400, () => kitsuGenre(w, g, 30).catch(() => null)) || [];
    if (!list.length) return { retry: true };
    const items = list.map((x, i) => `<li><a href="/${w}/${x.id}"><b>${esc(x.title)}</b></a>${x.year ? ` (${esc(x.year)})` : ''}${x.eps ? ` · ${x.eps} episodes` : ''}${x.ch ? ` · ${x.ch} chapters` : ''}${x.score ? ` · ${x.score}%` : ''}<br>${esc(cut(x.syn, 170))}</li>`).join('');
    const other = GENRE_LIST.filter(o => o !== g).map(o => `<a href="/${isM ? 'manga/genre' : 'genre'}/${encodeURIComponent(o)}">${esc(o)}</a>`).join(' · ');
    const top3 = list.slice(0, 3).map(x => x.title).join(', ');
    const q = [[`What are the best ${gl} ${w}?`, list.length ? `The most popular ${gl} ${w} right now include ${top3}. The full top ${list.length} list is on this page.` : `See the list of popular ${gl} ${w} on this page.`],
      [`Where can I ${isM ? 'read' : 'watch'} ${gl} ${w} ${isM ? 'online' : 'in Hindi'}?`, isM ? `Open any title for its official places to read, chapters and story.` : `Open any title for its official streaming sites. Free, legal Hindi dubbed anime is in the Watch free section.`]];
    return { k: [`${gl} ${w}`, `best ${gl} ${w}`, `top ${gl} ${w}`, `${gl} ${w} list`, `${gl} ${w} in hindi`, `popular ${gl} ${w}`], title: `Best ${g} ${W} – Top ${list.length || 30} ${g} ${W} List (${new Date().getFullYear()}) | AnimeLive`,
      desc: cut(`The best ${gl} ${w} ranked by popularity${top3 ? ': ' + top3 + ' and more' : ''}, with ${isM ? 'chapters and where to read' : 'episodes and where to watch in Hindi and English'}.`, 158), h1: `Best ${g} ${w}`,
      body: `<p>The most popular ${esc(gl)} ${w} of all time, ranked by how many fans follow them. Open a title to see its story, ${isM ? 'chapters, volumes and official places to read' : 'episodes, release dates and official places to watch'}.</p><ol>${items}</ol><h2>Common questions</h2>${q.map(([a, b]) => `<h3>${esc(a)}</h3><p>${esc(b)}</p>`).join('')}<h2>More ${w} genres</h2><p>${other}</p>${linksHtml()}`,
      ld: [crumbs([['Home', '/'], ...(isM ? [['Manga', '/manga']] : []), [`${g} ${w}`, path]]), { '@type': 'CollectionPage', name: `Best ${g} ${W}` }, ...(list.length ? [{ '@type': 'ItemList', name: `Best ${g} ${W}`, itemListElement: list.slice(0, 20).map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/${w}/${x.id}`, name: x.title })) }] : []), ...faqLd(q)] };
  }
  return null;
}

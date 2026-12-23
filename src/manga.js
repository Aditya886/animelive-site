// Manga data. Main source: AniList (same API as the anime pages).
// Backup source: Kitsu (kitsu.app), used automatically when AniList is down or rate-limited.
import { gql } from './api';

export const MMF = 'id title{romaji english}coverImage{large color}averageScore format countryOfOrigin';
export const KIND = { JP: 'Manga', KR: 'Manhwa', CN: 'Manhua', TW: 'Manhua' };
export const mpath = m => m.kitsu ? `/manga/k/${m.id}` : `/manga/${m.id}`;

const KITSU = 'https://kitsu.app/api/edge';
const cacheGet = k => { try { const c = JSON.parse(sessionStorage.getItem(k)); if (c && Date.now() - c.t < 6e5) return c.d; } catch { /* no storage */ } return null; };
const cacheSet = (k, d) => { try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch { /* full */ } };

export async function kitsu(path) {
  const k = 'k:' + path, hit = cacheGet(k);
  if (hit) return hit;
  const c = new AbortController(), to = setTimeout(() => c.abort(), 9000);
  try {
    const r = await fetch(KITSU + path, { headers: { Accept: 'application/vnd.api+json' }, signal: c.signal });
    if (!r.ok) throw new Error('Kitsu error ' + r.status);
    const j = await r.json(); cacheSet(k, j); return j;
  } finally { clearTimeout(to); }
}

// Kitsu record -> the same shape the AniList cards use.
const kd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? { year: +m[1], month: +m[2], day: +m[3] } : null; };
export const fromKitsu = d => {
  const a = d.attributes, t = a.titles || {};
  return {
    id: d.id, kitsu: true,
    title: { english: t.en || t.en_us || a.canonicalTitle, romaji: t.en_jp || a.canonicalTitle, native: t.ja_jp || null },
    coverImage: { large: a.posterImage?.medium || a.posterImage?.small || a.posterImage?.original, extraLarge: a.posterImage?.large || a.posterImage?.original, color: null },
    bannerImage: a.coverImage?.large || a.coverImage?.original || null,
    averageScore: a.averageRating ? Math.round(parseFloat(a.averageRating)) : null,
    format: a.subtype ? a.subtype.toUpperCase() : null,
    countryOfOrigin: a.subtype === 'manhwa' ? 'KR' : a.subtype === 'manhua' ? 'CN' : 'JP',
    description: a.synopsis || a.description || '', status: { current: 'RELEASING', finished: 'FINISHED', tba: 'NOT_YET_RELEASED', unreleased: 'NOT_YET_RELEASED', upcoming: 'NOT_YET_RELEASED' }[a.status] || a.status, chapters: a.chapterCount, volumes: a.volumeCount,
    startDate: kd(a.startDate), endDate: kd(a.endDate), genres: [], nsfw: a.ageRating === 'R18'
  };
};

// List definitions: the AniList filters, plus the equivalent Kitsu query used as backup.
export const LISTS = {
  trend: { a: { sort: ['TRENDING_DESC'] }, k: '/trending/manga?limit=20', label: 'Trending' },
  pub: { a: { sort: ['POPULARITY_DESC'], status: 'RELEASING' }, k: '/manga?filter[status]=current&sort=-userCount', label: 'Publishing now' },
  top: { a: { sort: ['SCORE_DESC'], pop: 20000 }, k: '/manga?sort=-averageRating&filter[averageRating]=80..', label: 'Top rated' },
  manhwa: { a: { sort: ['POPULARITY_DESC'], country: 'KR' }, k: '/manga?filter[subtype]=manhwa&sort=-userCount', label: 'Manhwa' },
  done: { a: { sort: ['POPULARITY_DESC'], status: 'FINISHED' }, k: '/manga?filter[status]=finished&sort=-userCount', label: 'Completed' }
};

// Only send the filters that are set: AniList rejects some null filter combinations.
const ARGS = { pg: ['Int', '__page'], st: ['MediaStatus', 'status'], c: ['CountryCode', 'countryOfOrigin'], g: ['String', 'genre'], q: ['String', 'search'], p: ['Int', 'popularity_greater'] };
const buildQ = v => {
  const k = Object.keys(ARGS).filter(x => v[x] != null), f = k.filter(x => x !== 'pg');
  return `query($s:[MediaSort],$n:Int${k.map(x => `,$${x}:${ARGS[x][0]}`).join('')}){Page(perPage:$n${v.pg ? ',page:$pg' : ''}){pageInfo{hasNextPage} media(type:MANGA,sort:$s,isAdult:false${f.map(x => `,${ARGS[x][1]}:$${x}`).join('')}){${MMF}}}}`;
};

// opts: { list } or { genre } or { q }. Returns { items, source }.
export async function mangaList({ list, genre, q, n = 24, page = 1 }) {
  const L = list ? LISTS[list] : null;
  const v = { pg: page > 1 ? page : null, s: q ? ['SEARCH_MATCH'] : L?.a.sort || ['POPULARITY_DESC'], st: L?.a.status || null, c: L?.a.country || null, g: genre || null, q: q || null, p: L?.a.pop || null, n };
  try {
    const used = Object.fromEntries(Object.entries(v).filter(([, x]) => x != null));
    const d = await gql(buildQ(used), used);
    return { items: d.Page.media, more: d.Page.pageInfo.hasNextPage, source: 'anilist' };
  } catch (e) {
    const path = q ? `/manga?filter[text]=${encodeURIComponent(q)}` : genre ? `/manga?filter[categories]=${encodeURIComponent(genre.toLowerCase())}&sort=-userCount` : L.k;
    const sep = path.includes('?') ? '&' : '?';
    const j = await kitsu(path + (path.startsWith('/trending') ? '' : `${sep}page[limit]=20&page[offset]=${(page - 1) * 20}`));
    return { items: j.data.map(fromKitsu).filter(m => !m.nsfw), more: !!j.links?.next && !path.startsWith('/trending'), source: 'kitsu' };
  }
}

export const MANGA_Q = `query($id:Int){Media(id:$id,type:MANGA){${MMF} title{native} description bannerImage coverImage{extraLarge} genres chapters volumes status isAdult source popularity favourites startDate{year month day} endDate{year month day} tags{name rank isMediaSpoiler} staff(perPage:4,sort:RELEVANCE){edges{role node{name{full}}}} externalLinks{site url type} relations{edges{relationType node{id type format title{romaji english} coverImage{large color} averageScore}}} characters(perPage:10,sort:[ROLE,FAVOURITES_DESC]){nodes{id name{full} image{large}}} recommendations(perPage:6,sort:RATING_DESC){nodes{mediaRecommendation{${MMF}}}}}}`;

// AniList id -> Kitsu id, used when AniList itself is unavailable.
export async function kitsuFromAnilist(id) {
  const j = await kitsu(`/mappings?filter[externalSite]=anilist/manga&filter[externalId]=${id}&include=item`);
  const it = (j.included || []).find(x => x.type === 'manga');
  if (!it) throw new Error('No backup record');
  return fromKitsu(it);
}
export async function kitsuManga(id) {
  const j = await kitsu(`/manga/${id}?include=categories`);
  const m = fromKitsu(j.data);
  m.genres = (j.included || []).filter(x => x.type === 'categories').map(x => x.attributes.title).slice(0, 8);
  return m;
}

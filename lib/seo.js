// Shared SEO helpers for Cloudflare Pages Functions (free tier).
import { COMICS, CATS } from '../src/comicdb.js';
import { SERIES } from '../src/library.js';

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
async function wiki(title) {
  const r = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title.replace(/ /g, '_')), { headers: { 'User-Agent': 'AnimeLive/1.0 (https://animelive.cc)' } });
  if (!r.ok) throw new Error('wiki ' + r.status);
  return r.json();
}
const crumbs = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })) });

// Fixed pages: title, description, keywords-rich intro.
const STATIC = {
  '/': ['AnimeLive – Anime Airing Schedule Today, Trending Anime, Manga, Comics & Movies', 'Watch-guide for anime fans: today\'s anime airing schedule in your time zone, trending and top-rated anime, manga, Marvel and DC comics, Hollywood movie release dates and legal places to watch in Hindi and English.'],
  '/manga': ['Manga – Trending, Top Rated Manga, Manhwa & Manhua and Where to Read | AnimeLive', 'Discover trending manga, manhwa and manhua, top-rated series, what is publishing now and official places to read online.'],
  '/comics': ['Comics – Marvel, DC, Image, Webtoons & Manga: Story, Where to Read and Watch | AnimeLive', 'Browse thousands of Marvel, DC, Image, Dark Horse and IDW comics, webtoons, manhwa and manga. Story, where to read officially, animated adaptations, plus free comics.'],
  '/movies': ['Hollywood Movies – Upcoming Release Dates, Marvel & DC Movies, Trailers, Where to Watch | AnimeLive', 'Upcoming Hollywood movie release dates, recent releases, Marvel, DC and animated movies with trailers, posters and where to watch on Netflix, Prime Video, JioHotstar and more.'],
  '/read': ['Read Comics Free Online – Free Comics & Webcomics | AnimeLive', 'Read complete comics free and legally: the Pepper&Carrot webcomic and Golden Age superhero, horror and crime comics, page by page.'],
  '/read/pc': ['Pepper&Carrot – Read the Fantasy Webcomic Free in English & Hindi | AnimeLive', 'Read all episodes of Pepper&Carrot, a free fantasy webcomic, in English, Hindi, Japanese and more.'],
  '/quiz': ['Anime Character Quiz – Guess the Anime Character | AnimeLive', 'Test your anime knowledge: guess the character from popular anime in a quick free quiz.'],
  '/about': ['About AnimeLive & Contact', 'AnimeLive is a free anime airing schedule, manga, comics and movie guide that points to legal places to watch and read.'],
  '/privacy': ['Privacy Policy | AnimeLive', 'How AnimeLive handles information, cookies and Google advertising.'],
  '/terms': ['Terms & Disclaimer | AnimeLive', 'Terms of use and disclaimer for AnimeLive.'],
  '/watch-free': ['Watch Anime Free Online – Official Hindi Dubbed Anime Episodes | AnimeLive', 'Watch anime free and legally: official full episodes in Hindi, Tamil, Telugu and English from Muse India, Ani-One India and Muse Asia, plus anime YouTubers and classic cartoons.'],
  '/countdown': ['Countdown – Upcoming Anime Release Dates, New Episodes & Movie Countdowns | AnimeLive', 'Live countdowns to upcoming anime premieres, the next episode of popular anime and upcoming Hollywood, Marvel and DC movies.'],
  '/my-list': ['My List – Saved Anime, Manga, Movies & Comics | AnimeLive', 'Save anime, manga, movies and comics, get your own episode schedule and add reminders to your calendar.'],
  '/vlogs': ['Top YouTube Vloggers – Food, Gaming, Study, Travel & Daily Vlogs | AnimeLive', 'Watch the latest vlogs from top YouTubers in one place: food vlogs, gaming and live streams, study vlogs, outdoor games and sports, daily-life, travel, tech and comedy, from Indian and international creators.'],
  '/cartoons': ['Cartoons – All Episodes, New Episodes & Where to Watch Free | AnimeLive', 'Every season and episode of your favourite cartoons, old and new: Motu Patlu, Shinchan, Doraemon, Tom and Jerry, Ben 10, SpongeBob and more, with upcoming episodes and free official videos.'],
  '/sections': ['All Sections – Site Map of AnimeLive', 'Every section of AnimeLive: anime schedule, trending anime, genres, manga, comics, movies, free comics and more.']
};
const AQ = `query($id:Int,$t:MediaType){Media(id:$id,type:$t){id type format title{romaji english native} description(asHtml:false) coverImage{extraLarge} bannerImage genres averageScore episodes chapters status startDate{year month day} isAdult studios(isMain:true){nodes{name}}}}`;

// Returns { title, desc, img, h1, body (html), ld (array), canonical } or null.
export async function pageMeta(path) {
  if (STATIC[path]) { const [t, d] = STATIC[path]; return { title: t, desc: d, h1: t.split(' – ')[0].split(' | ')[0], body: `<p>${esc(d)}</p>`, ld: [crumbs([['Home', '/'], ...(path === '/' ? [] : [[t.split(' – ')[0].split(' | ')[0], path]])])] }; }
  let m;
  if ((m = path.match(/^\/(anime|manga)\/(\d+)$/))) {
    const type = m[1].toUpperCase(), id = +m[2];
    const x = await cached('al:' + type + id, 86400, async () => (await anilist(AQ, { id, t: type })).Media);
    if (!x || x.isAdult) return null;
    const name = x.title.english || x.title.romaji, isA = type === 'ANIME', y = x.startDate?.year;
    const title = isA ? `${name} – Where to Watch, Episodes, Release & Characters | AnimeLive` : `${name} Manga – Where to Read, Chapters & Characters | AnimeLive`;
    const desc = cut(`${name}${y ? ` (${y})` : ''}: ${strip(x.description)}`, 158);
    const facts = [['Format', x.format], ['Year', y], [isA ? 'Episodes' : 'Chapters', isA ? x.episodes : x.chapters], ['Score', x.averageScore ? x.averageScore + '%' : null], ['Genres', (x.genres || []).join(', ')], ['Studio', x.studios?.nodes?.[0]?.name]].filter(f => f[1]);
    const ld = [crumbs([['Home', '/'], [isA ? 'Anime' : 'Manga', isA ? '/' : '/manga'], [name, path]]),
      isA ? { '@type': x.format === 'MOVIE' ? 'Movie' : 'TVSeries', name, alternateName: [x.title.romaji, x.title.native].filter(Boolean), description: cut(x.description, 300), image: x.coverImage?.extraLarge, genre: x.genres, ...(x.format !== 'MOVIE' && x.episodes ? { numberOfEpisodes: x.episodes } : {}), ...(y ? { datePublished: String(y) } : {}), ...(x.averageScore ? { aggregateRating: undefined } : {}) }
        : { '@type': 'Book', bookFormat: 'GraphicNovel', genre: ['Manga', ...(x.genres || [])], name, alternateName: [x.title.romaji, x.title.native].filter(Boolean), description: cut(x.description, 300), image: x.coverImage?.extraLarge }];
    return { title, desc, img: x.coverImage?.extraLarge, h1: name, ld,
      body: `<p>${esc(cut(x.description, 600))}</p><ul>${facts.map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join('')}</ul><p>${isA ? 'See where to watch ' + esc(name) + ' legally in Hindi and English, the next episode countdown and characters.' : 'See official places to read ' + esc(name) + ', chapters and characters.'}</p>` };
  }
  if ((m = path.match(/^\/movies\/(.+)$/))) {
    const t = decodeURIComponent(m[1]).replace(/_/g, ' '), s = await cached('wk:' + t, 86400, () => wiki(t));
    const name = s.title.replace(/ \((\d{4} )?(American )?(animated )?film\)$/i, '');
    return { title: `${name} – Release Date, Trailer & Where to Watch | AnimeLive`, desc: cut(s.extract, 158), img: s.originalimage?.source || s.thumbnail?.source, h1: name,
      body: `<p>${esc(s.extract)}</p><p>Find the trailer, release date and where to watch ${esc(name)} on Netflix, Prime Video, JioHotstar, ZEE5 and more.</p>`,
      ld: [crumbs([['Home', '/'], ['Movies', '/movies'], [name, path]]), { '@type': 'Movie', name, description: cut(s.extract, 300), image: s.originalimage?.source || s.thumbnail?.source }] };
  }
  if ((m = path.match(/^\/comics\/w\/(\w+)\/(.+)$/)) || (m = path.match(/^\/comics\/([\w-]+)$/))) {
    const cur = m.length === 2 ? COMICS.find(c => c.slug === m[1]) : null;
    if (m.length === 2 && !cur) return null;
    const t = cur ? cur.wiki : decodeURIComponent(m[2]), pub = cur ? (cur.pub || cur.p) : CATS[m[1]]?.name;
    const s = await cached('wk:' + t, 86400, () => wiki(t)), name = cur ? cur.t : s.title.replace(/ \(.*\)$/, '');
    return { title: `${name} Comics – Story, Where to Read & Watch | AnimeLive`, desc: cut(s.extract, 158), img: s.originalimage?.source || s.thumbnail?.source, h1: name,
      body: `<p>${esc(s.extract)}</p><p>Where to read ${esc(name)} officially${pub ? ' (' + esc(pub) + ')' : ''}, and its animated and live-action adaptations.</p>`,
      ld: [crumbs([['Home', '/'], ['Comics', '/comics'], [name, path]]), { '@type': 'ComicSeries', name, description: cut(s.extract, 300), image: s.originalimage?.source || s.thumbnail?.source, ...(pub ? { publisher: { '@type': 'Organization', name: String(pub) } } : {}) }] };
  }
  if ((m = path.match(/^\/cartoons\/(\d+)$/))) {
    const x = await cached('tvm:' + m[1], 86400, async () => { const r = await fetch('https://api.tvmaze.com/shows/' + m[1]); if (!r.ok) throw new Error('tvmaze'); return r.json(); });
    const name = x.name, desc = cut(`${name}: ${strip(x.summary)}`, 158), img = x.image?.original;
    return { title: `${name} – All Episodes, Seasons & Where to Watch | AnimeLive`, desc, img, h1: name,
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
    return { title: `Best ${g} ${isM ? 'Manga' : 'Anime'} – Top ${g} ${isM ? 'Manga' : 'Anime'} List | AnimeLive`, desc: `The best ${g.toLowerCase()} ${isM ? 'manga' : 'anime'}: popular and top-rated ${g.toLowerCase()} titles with ${isM ? 'where to read' : 'where to watch'} in Hindi and English.`, h1: `${g} ${isM ? 'manga' : 'anime'}`, body: '', ld: [crumbs([['Home', '/'], [`${g} ${isM ? 'manga' : 'anime'}`, path]])] };
  }
  return null;
}

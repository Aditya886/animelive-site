// Cartoons: show info, every season and episode, and upcoming episodes from TVmaze
// (free API, data licensed CC BY-SA: credited on every cartoon page). Fallback: short saved list.
export const TVM = 'https://api.tvmaze.com';
export const CAT = {
  india: { label: 'Popular in India', ids: [35173, 29247, 55578, 22518, 2560, 76107, 72208, 590, 951, 1264] },
  classic: { label: 'Classics', ids: [4296, 7358, 1955, 1953, 1956, 3932, 53331, 6966, 5251, 9733, 1603, 4159, 2565, 6301, 555] },
  modern: { label: 'Modern hits', ids: [713, 3134, 868, 290, 706, 2612, 672, 396, 4039, 18765] },
  kids: { label: 'Little kids', ids: [894, 4972, 41821, 11469, 5557, 68439] }
};
export const ALL_IDS = [...new Set(Object.values(CAT).flatMap(c => c.ids))];
// Which official YouTube channel (in watchfree.js TOONS) carries a network's cartoons.
// Extra official channels that carry particular shows (matched by show name).
const SHOW_CH = [[/tom and jerry|looney|scooby/i, ['wbkids', 'cnasia']], [/shin-?chan|doraemon|hattori|pok[eé]mon/i, ['museasia']], [/roll no/i, ['discoverykids']], [/lamput|gumball|we bare bears|powerpuff|ben 10|adventure time/i, ['cnasia', 'cnuk']]];
export const channelsFor = (name, network) => [...new Set([NET_CH[network], ...SHOW_CH.filter(([re]) => re.test(name)).flatMap(([, c]) => c)].filter(Boolean))];
export const NET_CH = { 'Cartoon Network': 'cnasia', Nickelodeon: 'nick', Nicktoons: 'nick', 'Nick Jr.': 'nickjr', Boomerang: 'wbkids', 'Adult Swim': null };

const cget = (k, ttl) => { try { const c = JSON.parse(sessionStorage.getItem(k)); if (c && Date.now() - c.t < ttl) return c.d; } catch { /* none */ } return null; };
const cset = (k, d) => { try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch { /* full */ } };
async function get(path, ms = 9000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try {
    let r = await fetch(TVM + path, { signal: c.signal });
    if (r.status === 429) { await new Promise(x => setTimeout(x, 1500)); r = await fetch(TVM + path, { signal: c.signal }); }
    if (!r.ok) throw new Error('tvmaze ' + r.status); return await r.json();
  } finally { clearTimeout(t); }
}
export const strip = h => String(h || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
export const net = s => s?.network?.name || s?.webChannel?.name || '';
const slim = s => ({ id: s.id, name: s.name, img: s.image?.medium || null, big: s.image?.original || null, year: (s.premiered || '').slice(0, 4), status: s.status, net: net(s), genres: s.genres || [] });

// Shows by id, 6 at a time to respect TVmaze's rate limit.
export async function shows(ids) {
  const k = 'tvs:' + ids.join(','), hit = cget(k, 864e5); if (hit) return hit;
  const out = [];
  for (let i = 0; i < ids.length; i += 6) out.push(...(await Promise.all(ids.slice(i, i + 6).map(id => get(`/shows/${id}`).then(slim).catch(() => null)))));
  const d = out.filter(Boolean); if (d.length) cset(k, d); return d;
}
export async function search(q) {
  const j = await get('/search/shows?q=' + encodeURIComponent(q));
  return j.map(x => x.show).filter(s => s.type === 'Animation').map(slim);
}
// One show with all episodes and the next episode.
export async function show(id) {
  const k = 'tv:' + id, hit = cget(k, 36e5); if (hit) return hit;
  const s = await get(`/shows/${id}?embed[]=episodes&embed[]=nextepisode`);
  const d = { ...slim(s), summary: strip(s.summary), rating: s.rating?.average, ended: s.ended, lang: s.language, url: s.url, officialSite: s.officialSite,
    next: s._embedded?.nextepisode ? ep(s._embedded.nextepisode) : null, eps: (s._embedded?.episodes || []).map(ep) };
  cset(k, d); return d;
}
const ep = e => ({ id: e.id, s: e.season, n: e.number, name: e.name, date: e.airdate, at: e.airstamp, rt: e.runtime, img: e.image?.medium || null, sum: strip(e.summary) });

// New cartoon episodes in the next 7 days (TV in US/UK/India + streaming), children's and family animation only.
const KIDS = /cartoon network|nick|disney|boomerang|pbs kids|cbeebies|pogo|discovery kids|hungama|sony yay|universal kids|cartoonito|baby/i;
export async function upcoming() {
  const k = 'tvup', hit = cget(k, 36e5); if (hit) return hit;
  const days = [...Array(7)].map((_, i) => new Date(Date.now() + i * 864e5).toISOString().slice(0, 10)), out = [];
  for (const d of days) {
    const lists = await Promise.all([get(`/schedule?country=US&date=${d}`).catch(() => []), get(`/schedule?country=IN&date=${d}`).catch(() => []), get(`/schedule/web?date=${d}`).catch(() => [])]);
    for (const e of lists.flat()) { const s = e.show || e._embedded?.show; if (!s || s.type !== 'Animation') continue;
      if (!(s.genres || []).some(g => /children|family/i.test(g)) && !KIDS.test(net(s))) continue;
      out.push({ ...ep(e), show: slim(s) }); }
  }
  const seen = new Set(), d = out.filter(e => !seen.has(e.id) && seen.add(e.id)).sort((a, b) => (a.at || a.date).localeCompare(b.at || b.date));
  cset(k, d); return d;
}

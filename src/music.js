// Music: free, legal, official songs only.
//  - Songs play from official YouTube channels: record labels and artists YouTube marks as verified (checked Dec 2026),
//    plus YouTube's auto-made "Artist - Topic" channels. Search keeps only those (see functions/api/ytmusic.js).
//  - Latest songs: each label's public feed (/api/yt). Upcoming: Wikipedia's album and Hindi film lists.
//  - Personal playlists are saved in this browser only (no account needed) and can be shared as a link.
import { latest } from './watchfree';
import { cleanTitle, thumb } from './musiclib';
export * from './musiclib';

const C = (n, id, color) => ({ n, id, color });
// Official channels (YouTube channel IDs). Feeds for these are allowed in functions/api/yt.js.
export const LABELS = {
  tseries: C('T-Series', 'UCq-Fj5jknLsUf-MWSy4_brA', '#e53935'), sonyindia: C('Sony Music India', 'UC56gTxNs4f9xZ7Pa2i5xNzg', '#ff6d00'),
  zeemusic: C('Zee Music Company', 'UCFFbwnve3yF62-tVXkTyHqg', '#7c4dff'), saregama: C('Saregama Music', 'UC_A7K2dXFsTMAciGmnNxy-Q', '#d81b60'),
  tips: C('Tips Official', 'UCJrDMFOdv1I2k8n9oK_V21w', '#00acc1'), yrf: C('YRF', 'UCbTLwN10NoCU4WDzLf1JMOA', '#fbc02d'),
  speed: C('Speed Records', 'UCOsyDsO5tIt-VZ1iwjdQmew', '#43a047'), dmf: C('Desi Music Factory', 'UCLtNvbkqea8wN_kGtfgx_Mw', '#f4511e'),
  apnapunjab: C('T-Series Apna Punjab', 'UCcvNYxWXR_5TjVK7cSCdW-g', '#c62828'), geetmp3: C('Geet MP3', 'UClZF7OsrECe3t_ADrjZEh_Q', '#8e24aa'),
  whitehill: C('White Hill Music', 'UCxQRUQmsAHA5GMAI4nddx_w', '#00897b'), tipspunjabi: C('Tips Punjabi', 'UCF8Ar7alYrtOI5SF6b7T0xA', '#26a69a'),
  aditya: C('Aditya Music', 'UCNApqoVYJbYSrni4YsbXzyQ', '#1e88e5'), tseriestelugu: C('T-Series Telugu', 'UCnJjcn5FrgrOEp5_N45ZLEQ', '#e53935'),
  sonysouth: C('Sony Music South', 'UCn4rEMqKtwBQ6-oEwbd4PcA', '#ff8f00'), thinkmusic: C('Think Music India', 'UCLbdVvreihwZRL6kwuEUYsA', '#5e35b1'),
  lahari: C('Lahari Music', 'UCnSqxrSfo1sK4WZ7nBpYW1Q', '#3949ab'), saregamatamil: C('Saregama Tamil', 'UCzee67JnEcuvjErRyWP3GpQ', '#ad1457'),
  saregamatelugu: C('Saregama Telugu', 'UC68nKdrLbLL0Vj7ilVkLmmg', '#ad1457'), tseriestamil: C('T-Series Tamil', 'UCAEv0ANkT221wXsTnxFnBsQ', '#e53935'),
  wave: C('Wave Music', 'UC22nIfOTM7KLIQuFGMKzQbg', '#0288d1'), wavebhojpuri: C('Wave Music Bhojpuri', 'UCYLlkv4hivYJlOk6Lo-RHNQ', '#0277bd'),
  bhaktisagar: C('T-Series Bhakti Sagar', 'UCaayLD9i5x4MmIoVZxXSv_g', '#ff9800'), saregamabhakti: C('Saregama Bhakti', 'UC6vQRTCxutg6fJLUGkDKynQ', '#ef6c00'),
  lofigirl: C('Lofi Girl', 'UCSJ4gkVC6NrvII8umztf0Ow', '#9575cd'), hybe: C('HYBE LABELS', 'UC3IZKseVpdzPSBaWxBxundA', '#ec407a'),
  atlantic: C('Atlantic Records', 'UCe4LM_eKc9ywRmVuBm5pjQg', '#546e7a'),
};
export const ARTISTS = {
  arijit: C('Arijit Singh', 'UCtFOW7jJXChfFNoucRFqRmw', '#ff7043'), arrahman: C('A. R. Rahman', 'UC3mb5QRlm4VQmOZD_P0ctGw', '#ffb300'),
  diljit: C('Diljit Dosanjh', 'UCZRdNleCgW-BGUJf-bbjzQg', '#26c6da'), apdhillon: C('AP Dhillon', 'UCsaXTlOmt0o9aGeC_n_r8VQ', '#90a4ae'),
  karanaujla: C('Karan Aujla', 'UC3XBkDeCVXCoCofFgfUZXGw', '#ffca28'), badshah: C('Badshah', 'UCUQg_UBQfVjptn7Wqcgzz-w', '#ab47bc'),
  anirudh: C('Anirudh Ravichander', 'UC1mupr-2YbkxQVmcO3ve6SA', '#29b6f6'), weeknd: C('The Weeknd', 'UC0WP5P-ufpRfjbNrmOWwLBQ', '#ef5350'),
  edsheeran: C('Ed Sheeran', 'UC0C-w0YjGpqDXGB8IHb662A', '#ffa726'), taylorswift: C('Taylor Swift', 'UCqECaJ8Gagnn7YCbPEzWH6g', '#f48fb1'),
  billie: C('Billie Eilish', 'UCiGm_E4ZwYSHV3bcW1pnSeQ', '#9ccc65'), dualipa: C('Dua Lipa', 'UC-J-KZfRV8c13fOCkhXdLiQ', '#ec407a'),
  brunomars: C('Bruno Mars', 'UCoUM-UJ7rirJYP8CQ0EIaHA', '#ffd54f'), coldplay: C('Coldplay', 'UCDPM_n1atn2ijUwHd0NNRQw', '#4fc3f7'),
  justinbieber: C('Justin Bieber', 'UCIwFjwMjI0y7PDBVEO9-bkQ', '#7986cb'), imaginedragons: C('Imagine Dragons', 'UCT9zcQNlyht7fRlcjmflRSA', '#ff8a65'),
  sabrina: C('Sabrina Carpenter', 'UCPKWE1H6xhxwPlqUlKgHb_w', '#f8bbd0'), postmalone: C('Post Malone', 'UCeLHszkByNZtPKcaVXOCOQQ', '#a1887f'),
  rose: C('ROSÉ', 'UCBo1hnzxV9rz3WVsv__Rn1g', '#f06292'), eminem: C('Eminem', 'UCfM3zsQsOnfWNUppiycmBuw', '#78909c'), ladygaga: C('Lady Gaga', 'UCNL1ZadSjHpjm4q9j2sVtOA', '#ba68c8'),
};
export const CH = { ...LABELS, ...ARTISTS };

// Categories. "feeds" = channels whose newest songs fill the page; "moods" = mixes built from official search results.
export const GENRES = [
  { k: 'bollywood', n: 'Bollywood', h: 'New Hindi songs 2026', g: ['#ff5f6d', '#ffc371'], feeds: ['tseries', 'sonyindia', 'zeemusic', 'saregama', 'tips', 'yrf', 'arijit'],
    moods: [['Romantic Hindi songs', ['arijit singh romantic', 'atif aslam', 'jubin nautiyal', 'shreya ghoshal']], ['90s Bollywood romantic', ['kumar sanu', 'udit narayan alka yagnik', 'lata mangeshkar 90s', 'sonu nigam 90s']], ['Party anthems', ['badshah party', 'bollywood party songs', 'honey singh']], ['Sad songs', ['arijit singh sad', 'emotional hindi songs']]] },
  { k: 'punjabi', n: 'Punjabi', h: 'Latest Punjabi songs 2026', g: ['#11998e', '#38ef7d'], feeds: ['speed', 'dmf', 'apnapunjab', 'geetmp3', 'whitehill', 'tipspunjabi', 'karanaujla', 'diljit', 'apdhillon'],
    moods: [['Punjabi hits', ['karan aujla', 'diljit dosanjh', 'ap dhillon', 'sidhu moose wala']], ['Wedding & bhangra', ['punjabi wedding songs', 'bhangra songs']]] },
  { k: 'south', n: 'Tamil & Telugu', h: 'New Tamil, Telugu & Kannada songs', g: ['#f7971e', '#ffd200'], feeds: ['aditya', 'tseriestelugu', 'sonysouth', 'thinkmusic', 'lahari', 'saregamatamil', 'saregamatelugu', 'tseriestamil', 'anirudh'],
    moods: [['Tamil hits', ['anirudh ravichander', 'tamil hit songs', 'sid sriram tamil']], ['Telugu hits', ['telugu hit songs', 'devi sri prasad', 'thaman telugu']], ['A. R. Rahman', ['a r rahman']]] },
  { k: 'bhojpuri', n: 'Bhojpuri', h: 'New Bhojpuri songs', g: ['#ee0979', '#ff6a00'], feeds: ['wave', 'wavebhojpuri'],
    moods: [['Pawan Singh', ['pawan singh']], ['Khesari Lal Yadav', ['khesari lal yadav']]] },
  { k: 'devotional', n: 'Bhajan & Devotional', h: 'Bhajans, aartis & mantras', g: ['#f12711', '#f5af19'], feeds: ['bhaktisagar', 'saregamabhakti'],
    moods: [['Hanuman Chalisa & bhajans', ['hanuman chalisa', 'hanuman bhajan']], ['Krishna bhajans', ['krishna bhajan']], ['Shiv bhajans', ['shiv bhajan']], ['Aarti', ['aarti']]] },
  { k: 'lofi', n: 'Lo-fi & Chill', h: 'Lo-fi, chill & study music', g: ['#654ea3', '#eaafc8'], feeds: ['lofigirl'],
    moods: [['Hindi lo-fi', ['hindi lofi official', 'bollywood lofi']], ['Chill English', ['chill pop songs', 'acoustic covers official']]] },
  { k: 'global', n: 'English & Global', h: 'Top English songs', g: ['#2193b0', '#6dd5ed'], feeds: ['weeknd', 'edsheeran', 'taylorswift', 'billie', 'dualipa', 'brunomars', 'coldplay', 'sabrina', 'rose', 'hybe'],
    moods: [['Pop hits', ['taylor swift', 'the weeknd', 'dua lipa', 'sabrina carpenter']], ['K-pop', ['bts', 'blackpink', 'rose apt']], ['Rock & alternative', ['imagine dragons', 'coldplay', 'linkin park']], ['Hip-hop', ['eminem', 'post malone', 'drake']]] },
];
export const genre = k => GENRES.find(g => g.k === k);

// ---------- songs ----------
// Song: { id, t, ch, len? }. Keep titles readable.
const SONGISH = /song|video|audio|lyric|official|music|feat|ft\.|full|mv\b|bhajan|aarti|chalisa|mantra|lofi|lo-fi|remix|\|/i;
const NOTSONG = /#shorts?\b|\bshorts\b|teaser|trailer|promo|behind the scenes|making of|interview|podcast|live stream|announcement|jukebox|non.?stop|nonstop|\bmashup\b|full album|\bhours?\b/i;
export const isSong = t => SONGISH.test(t) && !NOTSONG.test(t);

// Newest songs from a set of official channels, newest first.
export async function newSongs(keys, max = 40) {
  const res = await Promise.all(keys.map(k => latest(k, {}).then(d => d.items.map(x => ({ id: x.id, t: x.t, ch: CH[k]?.n || '', d: x.d, k }))).catch(() => [])));
  const seen = new Set();
  return res.flat().filter(x => x.id && isSong(x.t) && !seen.has(x.id) && seen.add(x.id)).sort((a, b) => (b.d || '').localeCompare(a.d || '')).slice(0, max);
}

// Search any song (official results only).
const sget = k => { try { const c = JSON.parse(sessionStorage.getItem(k)); if (c && Date.now() - c.t < 36e5) return c.d; } catch { /* none */ } return null; };
const sset = (k, d) => { try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch { /* full */ } };
export async function search(q) {
  q = q.trim(); if (q.length < 2) return [];
  const k = 'ytm:' + q.toLowerCase(), hit = sget(k); if (hit) return hit;
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 10000);
  try {
    const r = await fetch('/api/ytmusic?q=' + encodeURIComponent(q), { signal: ctl.signal });
    if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw new Error('search unavailable');
    const d = (await r.json()).map(x => ({ id: x.id, t: x.t, ch: x.ch, len: x.len }));
    sset(k, d); return d;
  } finally { clearTimeout(to); }
}
// A mood mix: several searches combined, de-duplicated, interleaved.
export async function mix(queries, max = 24) {
  const lists = await Promise.all(queries.map(q => search(q).catch(() => [])));
  const out = [], seen = new Set();
  for (let i = 0; out.length < max && lists.some(l => l[i]); i++) for (const l of lists) { const s = l[i]; if (s && !seen.has(s.id)) { seen.add(s.id); out.push(s); } }
  return out.slice(0, max);
}

// ---------- upcoming music ----------
const W = 'https://en.wikipedia.org/w/api.php?origin=*&format=json&formatversion=2&action=parse&prop=text&disabletoc=1&disableeditsection=1&page=';
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const txt = c => (c?.textContent || '').replace(/\[.*?\]/g, '').replace(/\s+/g, ' ').trim();
// Names separated by line breaks or links (cast, artists) come out as "A, B, C".
const names = c => { if (!c) return ''; const a = [...c.querySelectorAll('a')].map(x => txt(x)).filter(x => x && !/^\[/.test(x)); return a.length ? a.join(', ') : txt(c); };
const isHead = tr => tr.querySelector('th') && !tr.querySelector('td');
async function wp(page) {
  const k = 'wpm:' + page; try { const c = JSON.parse(localStorage.getItem(k)); if (c && Date.now() - c.t < 6 * 36e5) return c.d; } catch { /* none */ }
  const j = await (await fetch(W + encodeURIComponent(page))).json(); if (j.error) throw new Error(j.error.info);
  const d = new DOMParser().parseFromString(j.parse.text, 'text/html');
  return { d, save: v => { try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), d: v })); } catch { /* full */ } } };
}
// "List of <year> albums": the date cell ("January 8") spans several rows.
export function parseAlbums(doc, y) {
  const out = [];
  for (const t of doc.querySelectorAll('table.wikitable')) {
    if (!/Release date/i.test(txt(t))) continue;
    let date = null, left = 0;
    for (const tr of t.querySelectorAll('tr')) {
      if (isHead(tr) || /^Release date/i.test(txt(tr.children[0]))) continue;
      const c = [...tr.children]; let i = 0;
      if (left <= 0 && c[0]) { const m = /^([A-Za-z]+)\s*(\d{1,2})/.exec(txt(c[0])); const mi = m ? MON.indexOf(m[1].slice(0, 3).toUpperCase()) : -1; if (mi >= 0) { date = iso(y, mi, +m[2]); left = +(c[0].getAttribute('rowspan') || 1); i = 1; } }
      left--;
      const artist = txt(c[i]), album = txt(c[i + 1]);
      if (date && artist && album) out.push({ date, artist: names(c[i]) || artist, album, label: names(c[i + 3]).slice(0, 60), kind: 'album' });
    }
  }
  return out;
}
// "List of Hindi films of <year>": month ("JAN") and day cells span rows; songs usually arrive before the film.
export function parseHindiFilms(doc, y) {
  const out = [];
  for (const t of doc.querySelectorAll('table.wikitable')) {
    if (!/Opening/i.test(txt(t.querySelector('tr')))) continue;
    let mo = null, ml = 0, day = null, dl = 0;
    for (const tr of [...t.querySelectorAll('tr')].slice(1)) {
      const c = [...tr.children]; let i = 0;
      if (ml <= 0 && c[i]) { const mi = MON.indexOf(txt(c[i]).slice(0, 3).toUpperCase()); if (mi >= 0 && /^[A-Za-z]+$/.test(txt(c[i]).replace(/\s/g, ''))) { mo = mi; ml = +(c[i].getAttribute('rowspan') || 1); i++; } }
      if (dl <= 0 && c[i] && /^\d{1,2}$/.test(txt(c[i]))) { day = +txt(c[i]); dl = +(c[i].getAttribute('rowspan') || 1); i++; }
      ml--; dl--;
      const film = txt(c[i]);
      if (mo != null && day != null && film && !/^untitled/i.test(film)) out.push({ date: iso(y, mo, day), film, cast: names(c[i + 2]).slice(0, 70), studio: names(c[i + 3]).slice(0, 60), kind: 'film' });
    }
  }
  return out;
}
export async function upcoming() {
  const now = new Date(), y = now.getFullYear(), today = now.toISOString().slice(0, 10);
  const grab = async (page, fn, yy) => { try { const r = await wp(page); if (Array.isArray(r)) return r; const v = fn(r.d, yy); if (v.length) r.save(v); return v; } catch { return []; } };
  const [a1, a2, f1, f2] = await Promise.all([grab(`List of ${y} albums`, parseAlbums, y), grab(`List of ${y + 1} albums`, parseAlbums, y + 1),
    grab(`List of Hindi films of ${y}`, parseHindiFilms, y), grab(`List of Hindi films of ${y + 1}`, parseHindiFilms, y + 1)]);
  const keep = l => l.filter(x => x.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  return { albums: keep([...a1, ...a2]).slice(0, 80), films: keep([...f1, ...f2]).slice(0, 60) };
}


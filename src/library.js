// Free comic library. Every series here is public domain (US comics from the 1940s-50s whose copyright
// was never renewed; the same books are hosted by the Digital Comic Museum, which only accepts verified
// public-domain comics). Scans are read from the Internet Archive (archive.org), whose APIs allow browser use.
//
// Fallback chain for every step:
//  issue list:  archive.org search  ->  built-in issue list below
//  pages:       IIIF manifest (iiif.archive.org)  ->  archive.org metadata + page images  ->  link to archive.org
//  each image:  IIIF image  ->  archive.org page image  ->  "open on archive.org" link
//  cover:       archive.org thumbnail service  ->  first page  ->  title card

export const SERIES = [
  { slug: 'black-terror', title: 'Black Terror', pub: 'Nedor / Standard', years: '1942–1949', genre: 'Superhero', color: '#c9a227',
    blurb: 'Pharmacist Bob Benton becomes the Black Terror, fighting spies and gangsters with his sidekick Tim.',
    q: 'identifier:black-terror-*', re: /^black-terror-0?\d{1,2}([-_]|$)/,
    ids: ['black-terror-001-bcholmes', 'black-terror-002-standard-pg-63_20260728', 'black-terror-004-nedor-1944.01-c-2c-agentdynamo', 'black-terror-005-1944-53pg', 'black-terror-009-1945-52pg_202607', 'black-terror-012-standard', 'black-terror-014-standard-1946-04.-nedor-commandergood', 'black-terror-017-standard-1947.01-c-2c-agentdynamo', 'black-terror-020-standard-1947-titansfan-agentdynamo', 'black-terror-025-standard', 'black-terror-026-1949-bchat'] },
  { slug: 'daredevil-1941', title: 'Daredevil Comics (1941)', pub: 'Lev Gleason', years: '1941–1956', genre: 'Superhero · Adventure', color: '#d23a3a',
    blurb: 'The original Golden Age Daredevil with his boomerang, later joined by the Little Wise Guys. (Not the Marvel character.)',
    q: 'identifier:DaredevilComics*', re: /^DaredevilComics\d{3}/,
    ids: ['DaredevilComics001', 'DaredevilComics002', 'DaredevilComics003', 'DaredevilComics004', 'DaredevilComics005', 'DaredevilComics006', 'DaredevilComics008', 'DaredevilComics009', 'DaredevilComics011', 'DaredevilComics012'] },
  { slug: 'adventures-into-the-unknown', title: 'Adventures into the Unknown', pub: 'ACG', years: '1948–1956', genre: 'Horror · Supernatural', color: '#6b4fd8',
    blurb: 'The first ongoing horror comic: ghosts, curses, monsters and strange twists in every issue.',
    q: 'identifier:AdventuresIntoTheUnknown*', re: /^AdventuresIntoTheUnknown0[0-7]\d/,
    ids: ['AdventuresIntoTheUnknown001', 'AdventuresIntoTheUnknown002', 'AdventuresIntoTheUnknown003', 'AdventuresIntoTheUnknown004', 'AdventuresIntoTheUnknown005', 'AdventuresIntoTheUnknown006', 'AdventuresIntoTheUnknown007', 'AdventuresIntoTheUnknown008', 'AdventuresIntoTheUnknown009', 'AdventuresIntoTheUnknown010'] },
  { slug: 'frankenstein', title: 'Frankenstein', pub: 'Prize Comics', years: '1945–1954', genre: 'Horror · Comedy', color: '#4fa35a',
    blurb: "Dick Briefer's Frankenstein monster, first as a goofy comedy hero and later in dark horror stories.",
    q: 'identifier:Frankenstein0*', re: /^Frankenstein0\d\d$/,
    ids: ['Frankenstein001', 'Frankenstein002', 'Frankenstein003', 'Frankenstein004', 'Frankenstein005', 'Frankenstein007', 'Frankenstein008', 'Frankenstein012', 'Frankenstein016', 'Frankenstein018'] },
  { slug: 'crime-does-not-pay', title: 'Crime Does Not Pay', pub: 'Lev Gleason', years: '1942–1955', genre: 'Crime · True stories', color: '#8a8f98',
    blurb: 'Hard-boiled stories based on real criminals, narrated by Mr. Crime. A best-seller of its time.',
    q: 'identifier:CrimeDoesNotPay*', re: /^CrimeDoesNotPay\d{3}/,
    ids: ['CrimeDoesNotPay022firstIssue', 'CrimeDoesNotPay028', 'CrimeDoesNotPay034', 'CrimeDoesNotPay037', 'CrimeDoesNotPay039', 'CrimeDoesNotPay041'] }
];
export const series = slug => SERIES.find(s => s.slug === slug);

const IA = 'https://archive.org';
export const iaDetails = id => `${IA}/details/${id}`;
export const iaCover = id => `${IA}/services/img/${id}`;
const num = id => { const m = /(\d{1,3})(?!.*\d{3})/.exec(id.replace(/_20\d{4,}$/, '').replace(/-\d{4}.*$/, '')); return m ? +m[1] : 0; };
export const issueLabel = id => `Issue #${num(id)}`;

const cget = (k, ttl) => { try { const c = JSON.parse(sessionStorage.getItem(k)); if (c && Date.now() - c.t < ttl) return c.d; } catch { /* none */ } return null; };
const cset = (k, d) => { try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch { /* full */ } };
async function getJson(u, ms = 9000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); }
}

// Issues of a series, one per issue number, sorted.
export async function issues(s) {
  const k = 'lib:' + s.slug, hit = cget(k, 36e5); if (hit) return hit;
  let ids = null, src = 'live';
  try {
    const j = await getJson(`${IA}/advancedsearch.php?q=${encodeURIComponent(s.q + ' AND mediatype:texts')}&fl[]=identifier&rows=300&output=json`);
    ids = j.response.docs.map(d => d.identifier).filter(i => s.re.test(i));
    if (!ids.length) ids = null;
  } catch { /* fall back */ }
  if (!ids) { ids = s.ids; src = 'saved'; }
  const byNum = new Map();
  for (const id of ids) { const n = num(id); if (!byNum.has(n) || id.length < byNum.get(n).length) byNum.set(n, id); }
  const d = { list: [...byNum.entries()].sort((a, b) => a[0] - b[0]).map(([n, id]) => ({ n, id })), src };
  cset(k, d); return d;
}

// Page images of one issue: [{ src: [primary, backup] }]
export async function pages(id) {
  const k = 'pg:' + id, hit = cget(k, 864e5); if (hit) return hit;
  let out = null;
  try {
    const m = await getJson(`https://iiif.archive.org/iiif/3/${id}/manifest.json`, 12000);
    const list = (m.items || []).map((c, i) => {
      const svc = c.items?.[0]?.items?.[0]?.body?.service?.[0]?.id || c.items?.[0]?.items?.[0]?.body?.service?.[0]?.['@id'];
      const full = c.items?.[0]?.items?.[0]?.body?.id;
      return { src: [svc ? `${svc}/full/1100,/0/default.jpg` : full, `${IA}/download/${id}/page/n${i}_w1100.jpg`].filter(Boolean) };
    });
    if (list.length) out = list;
  } catch { /* fall back */ }
  if (!out) {
    const m = await getJson(`${IA}/metadata/${id}`);
    const n = +m.metadata?.imagecount || 0;
    if (!n) throw new Error('No pages');
    out = [...Array(n)].map((_, i) => ({ src: [`${IA}/download/${id}/page/n${i}_w1100.jpg`, `${IA}/download/${id}/page/n${i}.jpg`] }));
  }
  cset(k, out); return out;
}

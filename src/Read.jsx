// "Where to read" for a manga: official sources only.
// 1) Direct links AniList knows for this exact title (MANGA Plus, VIZ, Webtoon, Comikey...).
// 2) Backup: search links on official stores and apps, always shown, so there is something to click even
//    when AniList has no links for the title or is unreachable.
import { AMAZON_DOMAIN, AMAZON_TAG } from './config';
import { Rv } from './ui';

const q = encodeURIComponent;
const KNOWN = [
  ['manga plus', 'Free (latest chapters)', true, '#e4002b'], ['shonen jump', 'Subscription', false, '#ef7c00'], ['viz', 'Free chapters + paid', false, '#d8232a'],
  ['webtoon', 'Free with ads / coins', true, '#00d564'], ['tapas', 'Free + coins', true, '#ff4d4d'], ['comikey', 'Free chapters + paid', true, '#5b4bff'],
  ['k manga', 'Free chapters + points', true, '#e60039'], ['azuki', 'Subscription', false, '#2a6cff'], ['kodansha', 'Paid', false, '#003f87'],
  ['manga up', 'Free chapters', true, '#ff8a00'], ['inkr', 'Free chapters + paid', true, '#ff3d55'], ['tappytoon', 'Free + coins', true, '#ff6b9a'],
  ['lezhin', 'Free + coins', true, '#e5002d'], ['pocket comics', 'Free + coins', true, '#ff5b5b'], ['bilibili comics', 'Free + coins', true, '#00a1d6'],
  ['comic walker', 'Free chapters', true, '#e53a40'], ['bookwalker', 'Paid', false, '#2b8bd8'], ['yen press', 'Paid', false, '#7d3cff'],
  ['crunchyroll manga', 'Subscription', false, '#f47521'], ['mangamo', 'Subscription', false, '#ff3e6c'], ['line manga', 'Free + coins', true, '#06c755']
];
const BAD = /mangadex|mangakakalot|manganato|mangapark|batoto|mangafire|asurascan|reaperscan|mangareader|mangasee|comick/i;

function direct(links = []) {
  const seen = new Set(), out = [];
  for (const l of links) {
    if (!l.url || BAD.test(l.url) || l.type === 'SOCIAL') continue;
    const k = KNOWN.find(([n]) => l.site.toLowerCase().includes(n));
    if (!k || seen.has(l.site)) continue;
    seen.add(l.site); out.push({ n: l.site, href: l.url, cost: k[1], f: k[2], bc: k[3] });
  }
  return out;
}
const SEARCH = (t, kr) => [
  kr && { n: 'WEBTOON', a: 'Official Korean comics, many free', bc: '#00d564', href: `https://www.webtoons.com/en/search?keyword=${q(t)}` },
  { n: 'MANGA Plus', a: "Shueisha's free official app (One Piece, JJK...)", bc: '#e4002b', href: `https://www.google.com/search?q=${q(t + ' site:mangaplus.shueisha.co.jp')}` },
  { n: 'VIZ', a: 'Official English manga, free first chapters', bc: '#d8232a', href: `https://www.viz.com/search?search=${q(t)}` },
  !kr && { n: 'WEBTOON', a: 'Official comics, many free', bc: '#00d564', href: `https://www.webtoons.com/en/search?keyword=${q(t)}` },
  { n: 'BOOK☆WALKER', a: 'Official e-book volumes', bc: '#2b8bd8', href: `https://global.bookwalker.jp/search/?word=${q(t)}` },
  { n: 'Amazon Kindle', a: 'Digital and printed volumes', bc: '#ff9900', href: `https://${AMAZON_DOMAIN}/s?k=${q(t + ' manga')}${AMAZON_TAG ? '&tag=' + q(AMAZON_TAG) : ''}`, rel: AMAZON_TAG ? 'sponsored' : '' }
].filter(Boolean);

export default function Read({ t, links, country }) {
  const d = direct(links), s = SEARCH(t, country === 'KR');
  return (<Rv>
    <h2>Where to read</h2>
    {d.length > 0 && <><h3 className="gh">Official links for this title</h3>
      <div className="pl">{d.map(p => (
        <a key={p.n} className="pr" href={p.href} target="_blank" rel="noopener noreferrer" style={{ '--bc': p.bc }}>
          <span className="mono" aria-hidden="true">{p.n[0]}</span>
          <span><b>{p.n}</b> <span className={'tag ' + (p.f ? 'free' : 'paid')}>{p.cost}</span></span>
          <span className="go d">Read now</span>
        </a>))}</div></>}
    <h3 className="gh">{d.length ? 'Also search on' : 'Find it on official stores'}</h3>
    <div className="pl">{s.map(p => (
      <a key={p.n} className="pr" href={p.href} target="_blank" rel={`noopener noreferrer ${p.rel || ''}`} style={{ '--bc': p.bc }}>
        <span className="mono" aria-hidden="true">{p.n[0]}</span>
        <span><b>{p.n}</b><small className="mut">{p.a}</small></span>
        <span className="go">Search</span>
      </a>))}</div>
    <p className="note">We only link to official, licensed sources. Free chapters, prices and availability differ by title and country.{AMAZON_TAG ? ' Amazon links are affiliate links.' : ''}</p>
  </Rv>);
}

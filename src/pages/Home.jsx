import { load } from '../Safe';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MF, name, plain } from '../api';
import Ad from '../Ad';
import { mpath } from '../manga';
import { useManga } from './Manga';
// Below-the-fold rails load separately, so the first screen needs less code.
const MovieRail = lazy(load(() => import('./Movies').then(m => ({ default: m.MovieRail }))));
const GuideRowL = lazy(load(() => import('./Guides').then(m => ({ default: m.GuideRow })))), GuideRow = () => <Suspense fallback={<div className="railph" />}><GuideRowL /></Suspense>;
const Explore = lazy(load(() => import('./Sections').then(m => ({ default: m.Explore }))));
import { Card, Logo, Msg, Ranked, Rv, Wide, useGql, useTheme, useTitle } from '../ui';
import { px, pxSet } from '../img';

const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller', 'Mecha', 'Music'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SEASON = ['WINTER', 'WINTER', 'WINTER', 'SPRING', 'SPRING', 'SPRING', 'SUMMER', 'SUMMER', 'SUMMER', 'FALL', 'FALL', 'FALL'];
const L = `${MF} format bannerImage genres coverImage{extraLarge}`;
const cc = m => m.coverImage.color ? { '--cc': m.coverImage.color } : undefined;

const HERO_MS = 4200;
const HG = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Romance', 'Sci-Fi', 'Horror', 'Mystery', 'Sports', 'Supernatural', 'Slice of Life'];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const H = `${MF} format bannerImage genres coverImage{extraLarge} description`;
const HQ = `query($a:String,$b:String,$c:String){
  trend:Page(perPage:8){media(type:ANIME,sort:TRENDING_DESC,isAdult:false){${H}}}
  rated:Page(perPage:8){media(type:ANIME,sort:SCORE_DESC,popularity_greater:150000,isAdult:false){${H}}}
  soon:Page(perPage:8){media(type:ANIME,status:NOT_YET_RELEASED,sort:POPULARITY_DESC,isAdult:false){${H}}}
  movie:Page(perPage:8){media(type:ANIME,format:MOVIE,sort:POPULARITY_DESC,isAdult:false){${H}}}
  ga:Page(perPage:8){media(type:ANIME,genre:$a,sort:SCORE_DESC,popularity_greater:80000,isAdult:false){${H}}}
  gb:Page(perPage:8){media(type:ANIME,genre:$b,sort:SCORE_DESC,popularity_greater:80000,isAdult:false){${H}}}
  gc:Page(perPage:8){media(type:ANIME,genre:$c,sort:SCORE_DESC,popularity_greater:80000,isAdult:false){${H}}}}`;

// A fresh mix on every page load: random genres, random order, one pick from the top few of each list.
function buildSlides(D, g) {
  const lists = shuffle([['Trending right now', D.trend], ['Top rated of all time', D.rated], ['Most anticipated', D.soon], ['Top anime movie', D.movie], [`Top in ${g[0]}`, D.ga], [`Top in ${g[1]}`, D.gb], [`Top in ${g[2]}`, D.gc]]);
  const seen = new Set(), out = [];
  for (const [tag, p] of lists) {
    const c = p.media.filter(m => m.bannerImage && !seen.has(m.id)).slice(0, 3);
    if (!c.length) continue;
    const m = c[Math.random() * c.length | 0]; seen.add(m.id); out.push({ m, tag });
  }
  return out;
}

function Hero({ slides }) {
  const nav = useNavigate(), n = slides.length, [i, setI] = useState(0), [hold, setHold] = useState(false), drag = useRef(null);
  const f = slides[i].m, go = d => setI(x => (x + d + n) % n);
  useEffect(() => { if (hold) return; const t = setTimeout(() => go(1), HERO_MS); return () => clearTimeout(t); }, [i, hold, n]); // eslint-disable-line
  useTheme(f.coverImage.color);
  const mv = e => { const b = e.currentTarget.getBoundingClientRect(), st = e.currentTarget.style; st.setProperty('--hx', ((e.clientX - b.left) / b.width - .5).toFixed(3)); st.setProperty('--hy', ((e.clientY - b.top) / b.height - .5).toFixed(3)); };
  const down = e => { if (e.target.closest('a,button')) return; drag.current = e.clientX; setHold(true); };
  const up = e => { if (drag.current == null) return; const dx = e.clientX - drag.current; drag.current = null; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); if (e.pointerType !== 'mouse') setHold(false); };
  const key = e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  return (
    <section className={'hero' + (hold ? ' hold' : '')} tabIndex={0} aria-roledescription="carousel" aria-label="Featured anime" onKeyDown={key}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => { setHold(false); drag.current = null; }} onMouseMove={mv} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { drag.current = null; }}>
      <div className="hclip"><div className="bgp"><div className="bg" key={'b' + f.id}><img src={px(f.bannerImage, 1600)} srcSet={pxSet(f.bannerImage, [800, 1280, 1900])} sizes="100vw" alt="" fetchpriority={i === 0 ? 'high' : 'auto'} decoding="async" /></div></div><div className="shade" /></div>
      <div className="hc" key={f.id}>
        <p className="kick">{slides[i].tag}</p>
        <Logo m={f} as="h2" className="hl" fallback={<h2 className="gt">{name(f)}</h2>} />
        <div className="chips">{f.genres.slice(0, 4).map(g => <span key={g}>{g}</span>)}{f.averageScore ? <span>★ {(f.averageScore / 10).toFixed(1)}</span> : null}</div>
        <p className="desc">{plain(f.description).slice(0, 190)}…</p>
        <p>
          <Link className="btn p" to={`/anime/${f.id}`}>Details &amp; where to watch</Link>
          <button className="btn" onClick={() => nav('/anime/' + slides[Math.floor(Math.random() * n)].m.id)}>Surprise me</button>
        </p>
      </div>
      <div className="stack" aria-live="off">
        {slides.map(({ m }, k) => {
          const p = (k - i + n) % n, vis = p < 3;
          const body = <img loading={p < 3 ? 'eager' : 'lazy'} src={px(m.coverImage.extraLarge || m.coverImage.large, p === 0 ? 460 : 240)} width="230" height="325" alt={p === 0 ? name(m) : ''} draggable="false" />;
          return p === 0
            ? <Link key={m.id} className="scard" style={{ '--p': 0 }} to={`/anime/${m.id}`} aria-label={name(m)}>{body}</Link>
            : <button key={m.id} className="scard" style={{ '--p': vis ? p : 3 }} tabIndex={vis ? 0 : -1} aria-label={'Show ' + name(m)} aria-hidden={!vis} onClick={() => setI(k)}>{body}</button>;
        })}
      </div>
      <button className="hnav prev" aria-label="Previous" onClick={() => go(-1)}>‹</button>
      <button className="hnav next" aria-label="Next" onClick={() => go(1)}>›</button>
      <div className="dots" style={{ '--ms': HERO_MS + 'ms' }}>{slides.map(({ m }, k) => <button key={m.id} aria-label={'Show ' + name(m)} className={k === i ? 'on' : ''} onClick={() => setI(k)}><b><i key={i} /></b></button>)}</div>
    </section>
  );
}

function Schedule() {
  const days = useMemo(() => [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; }), []);
  const [sel, setSel] = useState(0), [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick(x => x + 1), 60000); return () => clearInterval(t); }, []);
  const a = Math.floor(days[sel] / 1000) - 1, now = Date.now();
  const sch = useGql(`query($a:Int,$b:Int){Page(perPage:50){airingSchedules(airingAt_greater:$a,airingAt_lesser:$b,sort:TIME){airingAt episode media{${MF} isAdult countryOfOrigin}}}}`, { a, b: a + 86401 }, [sel]);
  return (<>
    <h2 className="sh">Airing schedule <Link className="schall" to="/schedule">Full week</Link></h2>
    <div className="days">{days.map((d, i) => <button key={i} className={'dayt' + (i === sel ? ' on' : '')} onClick={() => setSel(i)}><span>{i ? d.toLocaleDateString([], { weekday: 'short' }) : 'Today'}</span><b>{d.getDate()}</b></button>)}</div>
    <Msg s={sch}>{() => {
      const items = sch.data.Page.airingSchedules.filter(s => !s.media.isAdult && s.media.countryOfOrigin === 'JP');
      if (!items.length) return <p className="mut">No episodes found for this day.</p>;
      const next = items.findIndex(s => s.airingAt * 1000 > now);
      return <div className="tl">{items.map((s, k) => {
        const t = s.airingAt * 1000, diff = t - now, m = s.media;
        const cd = diff > 0 ? 'in ' + (diff > 36e5 ? Math.floor(diff / 36e5) + 'h ' : '') + Math.floor(diff % 36e5 / 6e4) + 'm' : 'aired';
        return (<Link key={s.airingAt + '-' + m.id} className={'ti' + (diff <= 0 ? ' past' : '') + (k === next && sel === 0 ? ' next' : '')} to={`/anime/${m.id}`} style={cc(m)}>
          <span className="dot" /><time>{new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
          <span className="tc"><img loading="lazy" decoding="async" src={px(m.coverImage.large, 120)} width="40" height="56" alt="" /><span><b>{name(m)}</b><span className="mut">Episode {s.episode}</span></span><span className="badge">{k === next && sel === 0 ? 'Next up · ' : ''}{cd}</span></span>
        </Link>);
      })}</div>;
    }}</Msg>
  </>);
}

// one in-feed ad after the 6th card (never in the first row)
const withAd = cards => [...cards.slice(0, 6), <Ad key="ad" slot="homeFeed" kind="feed" className="adc" />, ...cards.slice(6)];

// Right-hand side: a different card style for every list
function Discover({ D, tr, season, year }) {
  const TABS = [['trend', 'Trending'], ['season', `${season} ${year}`], ['top', 'Top rated'], ['soon', 'Coming soon'], ['movies', 'Movies']];
  const [t, setT] = useState('trend');
  const body = {
    trend: <div className="rkg">{tr.slice(0, 10).map((m, i) => <Ranked key={m.id} m={m} i={i} />)}</div>,
    season: <div className="wgrid">{D.season.media.map(m => <Wide key={m.id} m={m} />)}</div>,
    top: <div className="grid">{withAd(D.top.media.map(m => <Card key={m.id} m={m} />))}</div>,
    soon: <div className="grid">{withAd(D.soon.media.map(m => <Card key={m.id} m={m} tag={m.startDate?.year ? (m.startDate.month ? MON[m.startDate.month - 1] + ' ' : '') + m.startDate.year : 'TBA'} />))}</div>,
    movies: <div className="grid">{withAd(D.movies.media.map(m => <Card key={m.id} m={m} />))}</div>
  }[t];
  return (<>
    <h2 className="sh">Discover</h2>
    <div className="seg dtabs" role="tablist" aria-label="Anime lists">{TABS.map(([k, v]) => <button key={k} role="tab" aria-selected={t === k} className={t === k ? 'on' : ''} onClick={() => setT(k)}>{v}</button>)}</div>
    <div className="dbody" key={t}>{body}</div>
  </>);
}

function MangaRail() {
  const s = useManga({ list: 'trend', n: 12 }, []);
  if (s.error || (s.data && !s.data.items.length)) return null;
  return (<Rv as="section" className="mrail">
    <div className="rhd"><h2 className="sh">Trending manga</h2><Link className="btn" to="/manga">All manga</Link></div>
    <Msg s={s}>{() => <div className="grid">{s.data.items.slice(0, 12).map(m => <Card key={m.id} m={m} to={mpath(m)} />)}</div>}</Msg>
  </Rv>);
}

export default function Home() {
  useTitle('Anime Airing Schedule Today – Episode Times & Countdown | AnimeLive', 'Daily anime airing schedule in your local time with episode countdowns, trending anime, new seasons and where to watch in Hindi and English.');
  const d0 = new Date(), se = SEASON[d0.getMonth()];
  const hm = useGql(`query($s:MediaSeason,$y:Int){
    trend:Page(perPage:24){media(type:ANIME,sort:TRENDING_DESC,isAdult:false){${L} description}}
    season:Page(perPage:8){media(type:ANIME,season:$s,seasonYear:$y,sort:POPULARITY_DESC,isAdult:false){${L}}}
    top:Page(perPage:12){media(type:ANIME,sort:SCORE_DESC,popularity_greater:100000,isAdult:false){${L}}}
    soon:Page(perPage:12){media(type:ANIME,status:NOT_YET_RELEASED,sort:POPULARITY_DESC,isAdult:false){${L} startDate{year month}}}
    movies:Page(perPage:12){media(type:ANIME,format:MOVIE,sort:POPULARITY_DESC,isAdult:false){${L}}}}`, { s: se, y: d0.getFullYear() });
  const hg = useMemo(() => shuffle(HG).slice(0, 3), []);
  const hs = useGql(HQ, { a: hg[0], b: hg[1], c: hg[2] }, []);
  const slides = useMemo(() => hs.data ? buildSlides(hs.data, hg) : [], [hs.data]); // eslint-disable-line
  return <Msg s={hm}>{() => {
    const D = hm.data, tr = D.trend.media, names = tr.slice(0, 12).map(name);
    return (<>
      {slides.length > 0 ? <Hero key={slides[0].m.id + slides.length} slides={slides} /> : hs.loading ? <section className="hero hskel" aria-hidden="true"><div className="hclip"><div className="shade" /></div></section> : null}
      <div className="marq" aria-hidden="true"><div>{[...names, ...names].map((n, k) => <span key={k}>{n}</span>)}</div></div>
      <h1 className="hh1">Anime live schedule today and new anime episodes</h1>
      <div className="split">
        <aside className="schedcol" aria-label="Airing schedule"><Schedule /></aside>
        <section className="listcol"><Discover D={D} tr={tr} season={se[0] + se.slice(1).toLowerCase()} year={d0.getFullYear()} /></section>
      </div>
      <GuideRow />
      <Suspense fallback={<div className="railph" />}><MovieRail /></Suspense>
      <MangaRail />
      <Ad slot="homeBanner" />
      <Rv as="h2" className="sh">Browse by genre</Rv>
      <Rv className="tiles">{GENRES.map((g, i) => <Link key={g} className="tile" to={`/genre/${encodeURIComponent(g)}`}><i>{String(i + 1).padStart(2, '0')}</i><b>{g}</b><em aria-hidden="true">{g[0]}</em></Link>)}</Rv>
      <Suspense fallback={<div className="railph" />}><Explore /></Suspense>
    </>);
  }}</Msg>;
}

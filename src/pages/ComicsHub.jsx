import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { COMICS, FREE_WATCH, PUBS, comic, readLinks, watchLink, wiki } from '../comicdb';
import { SERIES, iaCover } from '../library';
import { mpath } from '../manga';
import { titleStyle } from '../titleStyle';
import { useManga } from './Manga';
import { Backdrop, Title } from './Anime';
import Ad from '../Ad';
import { Card, Msg, Rv, useTheme, useTitle } from '../ui';

function useWiki(page) {
  const [s, set] = useState({ loading: true });
  useEffect(() => { let ok = true; set({ loading: true }); wiki(page).then(d => ok && set({ data: d }), e => ok && set({ error: e })); return () => { ok = false; }; }, [page]);
  return s;
}
// Cover from Wikipedia; if there is none (or it fails), a styled title card in the publisher's colour.
function Cover({ c, big }) {
  const w = useWiki(c.wiki), [bad, setBad] = useState(false);
  const src = big ? w.data?.img : (w.data?.thumb || w.data?.img);
  if (src && !bad) return <img loading="lazy" src={src} alt={big ? `${c.t}` : ''} onError={() => setBad(true)} />;
  return <div className="tcard" aria-hidden="true"><span>{PUBS[c.p].name}</span><b>{c.t}</b></div>;
}
const ComicCard = ({ c }) => (
  <Link className="card ccard" to={`/comics/${c.slug}`} style={{ '--cc': PUBS[c.p].color }}>
    <div className="ccov"><Cover c={c} /></div>
    <div className="cm"><b>{c.t}</b><small>{c.pub || PUBS[c.p].name} · {c.y}</small></div>
  </Link>
);

const TABS = [['all', 'All'], ['marvel', 'Marvel'], ['dc', 'DC'], ['indie', 'Indie'], ['webtoon', 'Webtoon & Manhwa'], ['animated', 'Animated'], ['manga', 'Anime & Manga'], ['free', 'Free to read'], ['watch', 'Free to watch']];

function MangaTab() {
  const s = useManga({ list: 'trend', n: 18 }, []);
  return <><Msg s={s}>{() => <div className="grid">{s.data.items.map(m => <Card key={m.id} m={m} to={mpath(m)} />)}</div>}</Msg>
    <p className="note">Manga and manhwa behind your favourite anime. <Link to="/manga">See the full manga section</Link>.</p></>;
}
function FreeRead() {
  return <><div className="lib">
    <Link className="ser" to="/read/pc" style={{ '--sc': '#e8a33d' }}><div className="sc"><span>Pepper&amp;Carrot</span></div><div><span className="kick">Fantasy · Webcomic</span><b>Pepper&amp;Carrot</b><small className="mut">A young witch and her cat. Available in many languages.</small></div></Link>
    {SERIES.map(s => <Link key={s.slug} className="ser" to={`/read/s/${s.slug}`} style={{ '--sc': s.color }}><div className="sc"><img loading="lazy" src={iaCover(s.ids[0])} alt="" /></div><div><span className="kick">{s.genre} · {s.years}</span><b>{s.title}</b><small className="mut">{s.blurb}</small></div></Link>)}
  </div><p className="note">Complete comics you can read on AnimeLive, free and legal (Creative Commons or public domain). <Link to="/read">Open the free comics shelf</Link>.</p></>;
}
export function FreeWatch({ only }) {
  const [on, setOn] = useState(null);
  const list = only ? FREE_WATCH.filter(v => v.t.toLowerCase().includes(only)) : FREE_WATCH;
  return <><div className="fw-grid">{list.map(v => (
    <div key={v.id} className="fwv">
      {on === v.id ? <iframe title={v.t} src={`https://archive.org/embed/${v.id}`} allow="fullscreen" allowFullScreen loading="lazy" />
        : <button className="fwp" onClick={() => setOn(v.id)} aria-label={`Play ${v.t}`}><img loading="lazy" src={iaCover(v.id)} alt="" /><span className="play">▶</span></button>}
      <b>{v.t}</b><small className="mut">{v.y} · Classic cartoon · <a href={`https://archive.org/details/${v.id}`} rel="noopener noreferrer">archive.org</a></small>
    </div>))}</div>
    <p className="note">Classic Fleischer Studios Superman cartoons from the 1940s, now in the public domain, streamed from the Internet Archive.</p></>;
}

export function ComicsHub() {
  const [sp, setSp] = useSearchParams(), tab = sp.get('tab') || 'all';
  useTheme('#e23636');
  useTitle('Comics – Marvel, DC, Indie & Webtoons: Where to Read and Watch | AnimeLive', 'Discover Marvel, DC, indie comics and webtoons: story, where to read officially, animated adaptations, plus free comics and cartoons to enjoy on AnimeLive.');
  const list = tab === 'all' ? COMICS : tab === 'animated' ? COMICS.filter(c => c.w.some(([, k]) => /Animated|Anime/.test(k))) : COMICS.filter(c => c.p === tab);
  return (<>
    <section className="mhead"><div><span className="kick">Marvel · DC · Indie · Webtoons</span><h1 className="gt">Comics</h1>
      <p className="mut">Find out what a comic is about, where to read it officially and where to watch its animated version. Plus complete comics and classic cartoons you can enjoy free right here.</p></div></section>
    <Link className="freecta" to="?tab=free"><span className="kick">Free on AnimeLive</span><b>Read complete comics free</b><small>Pepper&amp;Carrot and Golden Age superhero, horror and crime classics, page by page.</small><span className="go d">Start reading</span></Link>
    <div className="seg dtabs ctabs" role="tablist" aria-label="Comic categories">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setSp(k === 'all' ? {} : { tab: k }, { replace: true })}>{l}</button>)}</div>
    <div className="dbody" key={tab}>
      {tab === 'manga' ? <MangaTab /> : tab === 'free' ? <FreeRead /> : tab === 'watch' ? <FreeWatch /> :
        <div className="grid">{list.map(c => <ComicCard key={c.slug} c={c} />)}</div>}
    </div>
    <Ad slot="browse" />
    {tab !== 'free' && <><Rv as="h2" className="sh">Free to read</Rv><FreeRead /></>}
  </>);
}

export function ComicDetail() {
  const { slug } = useParams(), c = comic(slug), w = useWiki(c?.wiki || '-');
  const col = c ? PUBS[c.p].color : null;
  useTheme(col);
  useTitle(c ? `${c.t} comics – story, where to read & watch | AnimeLive` : 'Comics | AnimeLive', c && c.b);
  const ts = useMemo(() => titleStyle(c?.g || [], c ? c.y : 0, c?.t || ''), [slug]); // eslint-disable-line
  if (!c) return <p>Comic not found. <Link to="/comics">See all comics</Link></p>;
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const anim = c.w.filter(([, k]) => /Animated|Anime/.test(k)), live = c.w.filter(([, k]) => !/Animated|Anime/.test(k));
  const more = COMICS.filter(x => x.p === c.p && x.slug !== c.slug).slice(0, 6);
  const specs = [['Publisher', c.pub || PUBS[c.p].name], ['First published', c.y], ['Genres', c.g.join(', ')], ['Adaptations', c.w.length || null]].filter(([, v]) => v);
  return (<>
    {w.data?.img && <Backdrop img={w.data.img} />}
    <section className="dh">
      <div className="dbanner brk"><div className={'dbimg' + (w.data?.img ? '' : ' nob')} style={w.data?.img ? { backgroundImage: `url(${w.data.img})` } : { background: `linear-gradient(120deg, ${col}, #0a0a18)` }} /><i className="scan" /></div>
      <div className="dmain">
        <div className="holow brk"><div className="poster-img hp ccov"><Cover c={c} big /></div></div>
        <div className="dinfo">
          <div className="chips">{c.g.map(g => <span key={g}>{g}</span>)}</div>
          <Title t={c.t} ts={ts} />
          <dl className="specs">{specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="dcta">
            <button className="btn p" onClick={() => go('read')}>Where to read</button>
            {c.w.length > 0 && <button className="btn" onClick={() => go('watch')}>Where to watch</button>}
            {c.free === 'superman' && <button className="btn" onClick={() => go('free')}>Watch free cartoons</button>}
          </div>
        </div>
      </div>
    </section>

    <Rv as="section" id="story" className="story"><div>
      <h2 className="sh">Story</h2>
      <p className="prose">{w.data?.text || c.b}</p>
      {w.data?.url && <p className="note">Summary from <a href={w.data.url} rel="noopener noreferrer">Wikipedia</a>, available under <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener noreferrer license">CC BY-SA 4.0</a>.</p>}
    </div></Rv>

    <Rv as="section" id="read" className="anchor"><h2 className="sh">Where to read</h2>
      <div className="pl">{readLinks(c).map(p => (
        <a key={p.n} className="pr" href={p.href} target="_blank" rel="noopener noreferrer" style={{ '--bc': p.bc }}>
          <span className="mono" aria-hidden="true">{p.n[0]}</span><span><b>{p.n}</b><small className="mut">{p.a}</small></span><span className="go">Open</span>
        </a>))}</div>
      <p className="note">We only link to official sources. Prices and free chapters differ by country.</p>
    </Rv>
    <Ad slot="detailA" kind="article" />

    {c.w.length > 0 && <Rv as="section" id="watch" className="anchor"><h2 className="sh">Where to watch</h2>
      {[['Animated', anim], ['Live action', live]].filter(([, l]) => l.length).map(([h, l]) => <div key={h}><h3 className="gh">{h}</h3>
        <div className="pl">{l.map(([t, k]) => (
          <a key={t + k} className="pr" href={watchLink(t)} target="_blank" rel="noopener noreferrer" style={{ '--bc': col }}>
            <span className="mono" aria-hidden="true">▶</span><span><b>{t}</b><small className="mut">{k}</small></span><span className="go">Find where to stream</span>
          </a>))}</div></div>)}
      <p className="note">Streaming services change by country; the link shows where it is available for you.</p>
    </Rv>}

    {c.free === 'superman' && <Rv as="section" id="free" className="anchor"><h2 className="sh">Free to watch</h2><FreeWatch only="superman" /></Rv>}

    <Ad slot="detailB" />
    <Rv as="section"><h2 className="sh">Free to read</h2><FreeRead /></Rv>
    {more.length > 0 && <Rv as="section"><h2 className="sh">More from {PUBS[c.p].name}</h2><div className="grid">{more.map(x => <ComicCard key={x.slug} c={x} />)}</div></Rv>}
  </>);
}

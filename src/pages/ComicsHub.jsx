import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CATS, COMICS, FREE_WATCH, PUBS, adaptations, catalog, comic, isAnim, readLinks, similar, watchLink, wiki } from '../comicdb';
import { mangaList } from '../manga';
import { SERIES, iaCover } from '../library';
import { mpath } from '../manga';
import { titleStyle } from '../titleStyle';
import { useManga } from './Manga';
import { Backdrop, Title } from './Anime';
import Ad from '../Ad';
import { Card, Fav, Msg, Rv, useTheme, useTitle } from '../ui';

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

const TABS = [['all', 'Featured'], ...Object.entries(CATS).map(([k, v]) => [k, v.name]), ['manga', 'Anime & Manga'], ['animated', 'Animated'], ['free', 'Free to read'], ['watch', 'Free to watch']];
const wpath = (key, title) => `/comics/w/${key}/${encodeURIComponent(title.replace(/ /g, '_'))}`;

// Card for a Wikipedia catalogue item.
const WCard = ({ it, k }) => (
  <Link className="card ccard" to={wpath(k, it.title)} style={{ '--cc': CATS[k].color }}>
    <div className="ccov">{it.img ? <img loading="lazy" src={it.img} alt="" /> : <div className="tcard"><span>{CATS[k].name}</span><b>{it.title}</b></div>}</div>
    <div className="cm"><b>{it.title.replace(/ \((comics?|comic book|comic series|Marvel Comics|DC Comics|manhwa|webtoon)\)$/i, '')}</b><small>{it.desc ? it.desc.slice(0, 60) : CATS[k].name}</small></div>
  </Link>
);

// Infinite list: loads the next page when the sentinel scrolls into view, with a button as backup.
export function useInfinite(load, deps) {
  const [st, set] = useState({ items: [], next: 0, loading: true, error: null });
  const busy = useRef(false), gen = useRef(0);
  const more = (reset) => {
    if (busy.current && !reset) return;
    const g = reset ? ++gen.current : gen.current;
    busy.current = true; set(x => ({ ...(reset ? { items: [], next: 0 } : x), loading: true, error: null }));
    const from = reset ? 0 : st.next;
    load(from).then(d => { if (g !== gen.current) return; busy.current = false;
      set(x => { const seen = new Set((reset ? [] : x.items).map(i => i.key)); return { items: [...(reset ? [] : x.items), ...d.items.filter(i => !seen.has(i.key))], next: d.next, loading: false, error: null }; }); },
    e => { if (g !== gen.current) return; busy.current = false; set(x => ({ ...x, loading: false, error: e })); });
  };
  useEffect(() => { more(true); }, deps); // eslint-disable-line
  return [st, () => more(false)];
}
function Sentinel({ onSee, active }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!active || !ref.current) return;
    const io = new IntersectionObserver(e => e[0].isIntersecting && onSee(), { rootMargin: '600px' });
    io.observe(ref.current); return () => io.disconnect();
  });
  return <div ref={ref} />;
}
export function Feed({ st, more, render, fallback }) {
  return <>
    {st.items.length > 0 && <div className="grid">{st.items.map(render)}</div>}
    {st.loading && <div className="skels"><i /><i /><i /><i /><i /><i /></div>}
    {st.error && !st.items.length && fallback}
    {st.error && st.items.length > 0 && <p className="mut">Could not load more right now. <button className="btn" onClick={more}>Try again</button></p>}
    {!st.loading && !st.error && st.items.length === 0 && <p className="mut">Nothing found. Try another name.</p>}
    {!st.loading && !st.error && st.next != null && st.items.length > 0 && <><Sentinel active onSee={more} /><p className="ctr"><button className="btn" onClick={more}>Load more</button></p></>}
  </>;
}

function CatTab({ k, q }) {
  const [st, more] = useInfinite(off => catalog(k, { q, offset: off }).then(d => ({ items: d.items.map(i => ({ ...i, key: i.title })), next: d.next })), [k, q]);
  const fb = COMICS.filter(c => PUBS[c.p] && (c.p === CATS[k].rp && (CATS[k].rp !== 'indie' || c.pub === CATS[k].pub)));
  return <Feed st={st} more={more} render={it => <WCard key={it.key} it={it} k={k} />}
    fallback={<>{fb.length > 0 && <div className="grid">{fb.map(c => <ComicCard key={c.slug} c={c} />)}</div>}<p className="note">The full {CATS[k].name} catalogue could not load right now{fb.length ? ', so here are our featured picks' : ''}. Please refresh in a minute.</p></>} />;
}
function MangaTab({ q }) {
  const [st, more] = useInfinite(pg => mangaList(q ? { q, n: 30, page: pg + 1 } : { list: 'trend', n: 30, page: pg + 1 }).then(d => ({ items: d.items.map(m => ({ ...m, key: (m.kitsu ? 'k' : '') + m.id })), next: d.more ? pg + 1 : null })), [q]);
  return <><Feed st={st} more={more} render={m => <Card key={m.key} m={m} to={mpath(m)} />} fallback={<p className="mut">Could not load manga right now. Please refresh in a minute.</p>} />
    <p className="note">Manga, manhwa and manhua from AniList (over 100,000 titles). <Link to="/manga">Open the manga section</Link>.</p></>;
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
  const [sp, setSp] = useSearchParams(), tab = sp.get('tab') || 'all', q = sp.get('q') || '';
  const searchable = CATS[tab] || tab === 'manga';
  useTheme(CATS[tab]?.color || '#e23636');
  useTitle('Comics – Marvel, DC, Image, Dark Horse, Webtoons & Manga: Where to Read and Watch | AnimeLive', 'Browse thousands of Marvel, DC, Image, Dark Horse and IDW comics, webtoons, manhwa and manga: story, where to read officially and animated adaptations, plus free comics and cartoons.');
  const list = tab === 'animated' ? COMICS.filter(c => c.w.some(([, k]) => isAnim(k))) : COMICS;
  const setTab = k => setSp(k === 'all' ? {} : { tab: k }, { replace: true });
  return (<>
    <section className="mhead"><div><span className="kick">Marvel · DC · Image · Dark Horse · Webtoons · Manga</span><h1 className="gt">Comics</h1>
      <p className="mut">Thousands of comics: find out what each is about, where to read it officially and where to watch its animated version. Plus complete comics and classic cartoons you can enjoy free right here.</p></div>
      {searchable && <form className="sf msf" onSubmit={e => { e.preventDefault(); const v = new FormData(e.target).get('q').trim(); setSp(v ? { tab, q: v } : { tab }, { replace: true }); }}>
        <input key={tab} name="q" defaultValue={q} placeholder={`Search ${tab === 'manga' ? 'manga' : CATS[tab].name}`} aria-label="Search comics" /></form>}
    </section>
    <Link className="freecta" to="?tab=free"><span className="kick">Free on AnimeLive</span><b>Read complete comics free</b><small>Pepper&amp;Carrot and Golden Age superhero, horror and crime classics, page by page.</small><span className="go d">Start reading</span></Link>
    <div className="seg dtabs ctabs" role="tablist" aria-label="Comic categories">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
    <div className="dbody" key={tab + q}>
      {CATS[tab] ? <CatTab k={tab} q={q} /> : tab === 'manga' ? <MangaTab q={q} /> : tab === 'free' ? <FreeRead /> : tab === 'watch' ? <FreeWatch /> : <>
        {tab === 'all' && <p className="mut">Our picks. Open a publisher tab to browse its full catalogue.</p>}
        <div className="grid">{list.map(c => <ComicCard key={c.slug} c={c} />)}</div>
        {tab === 'all' && <div className="pubjump">{Object.entries(CATS).map(([k, v]) => <button key={k} className="btn" style={{ '--bc': v.color }} onClick={() => setTab(k)}>All {v.name} comics ›</button>)}</div>}
      </>}
    </div>
    <Ad slot="browse" />
    {tab !== 'free' && <><Rv as="h2" className="sh">Free to read</Rv><FreeRead /></>}
  </>);
}

// Detail page for any title in the big catalogues (Wikipedia + Wikidata).
export function ComicWiki() {
  const { key, title } = useParams(), C = CATS[key], page = title;
  const w = useWiki(page);
  const [ad, setAd] = useState({ loading: true }), [sim, setSim] = useState([]);
  const t = (w.data?.title || decodeURIComponent(title).replace(/_/g, ' '));
  const cur = COMICS.find(c => c.wiki === page);
  useTheme(C?.color);
  useTitle(`${t} Comics – Story, Where to Read & Watch | AnimeLive`, w.data?.text?.slice(0, 155));
  useEffect(() => { if (!w.data) return; let ok = true;
    adaptations(w.data.qid).then(d => ok && setAd({ data: d }), e => ok && setAd({ error: e }));
    similar(key, w.data.title).then(d => ok && setSim(d), () => {});
    return () => { ok = false; }; }, [w.data?.qid]); // eslint-disable-line
  const ts = useMemo(() => titleStyle([], t.length, t), [t]);
  if (!C) return <p>Not found. <Link to="/comics">See all comics</Link></p>;
  if (cur) return <ComicDetail slugOverride={cur.slug} />;
  const name = t.replace(/ \((comics?|comic book|comic series|Marvel Comics|DC Comics|manhwa|webtoon)\)$/i, '');
  const c = { t: name, p: C.rp, pub: C.pub };
  const watch = ad.data?.length ? ad.data : null, anim = watch?.filter(([, k]) => isAnim(k)) || [], live = watch?.filter(([, k]) => !isAnim(k)) || [];
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  return (<>
    {w.data?.img && <Backdrop img={w.data.img} />}
    <section className="dh">
      <div className="dbanner brk"><div className={'dbimg' + (w.data?.img ? '' : ' nob')} style={w.data?.img ? { backgroundImage: `url(${w.data.img})` } : { background: `linear-gradient(120deg, ${C.color}, #0a0a18)` }} /><i className="scan" /></div>
      <div className="dmain">
        <div className="holow brk"><div className="poster-img hp ccov" style={{ '--cc': C.color }}>{w.data?.img ? <img src={w.data.img} alt={name} /> : <div className="tcard"><span>{C.name}</span><b>{name}</b></div>}</div></div>
        <div className="dinfo">
          <div className="chips"><span>{C.pub || C.name}</span>{w.data?.desc && <span>{w.data.desc.slice(0, 60)}</span>}</div>
          <Title t={name} ts={ts} />
          <div className="dcta"><Fav big item={{ key: 'comic:' + key + ':' + page, k: 'comic', t: name, img: w.data?.img, to: wpath(key, t) }} /><button className="btn p" onClick={() => go('read')}>Where to read</button>{watch && <button className="btn" onClick={() => go('watch')}>Where to watch</button>}</div>
        </div>
      </div>
    </section>
    <Rv as="section" id="story" className="story"><div><h2 className="sh">Story</h2>
      {w.loading ? <div className="skels"><i /></div> : w.data ? <p className="prose">{w.data.text}</p> : <p className="mut">Summary unavailable right now.</p>}
      {w.data?.url && <p className="note">Summary from <a href={w.data.url} rel="noopener noreferrer">Wikipedia</a>, available under <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener noreferrer license">CC BY-SA 4.0</a>.</p>}
    </div></Rv>
    <Rv as="section" id="read" className="anchor"><h2 className="sh">Where to read</h2>
      <div className="pl">{readLinks(c).map(p => (<a key={p.n} className="pr" href={p.href} target="_blank" rel="noopener noreferrer" style={{ '--bc': p.bc }}><span className="mono" aria-hidden="true">{p.n[0]}</span><span><b>{p.n}</b><small className="mut">{p.a}</small></span><span className="go">Open</span></a>))}</div>
      <p className="note">We only link to official sources. Prices and free chapters differ by country.</p></Rv>
    <Ad slot="detailA" kind="article" />
    <Rv as="section" id="watch" className="anchor"><h2 className="sh">Where to watch</h2>
      {watch ? [['Animated', anim], ['Live action', live]].filter(([, l]) => l.length).map(([h, l]) => <div key={h}><h3 className="gh">{h}</h3><div className="pl">{l.map(([x, k, y]) => (
        <a key={x + k} className="pr" href={watchLink(x)} target="_blank" rel="noopener noreferrer" style={{ '--bc': C.color }}><span className="mono" aria-hidden="true">▶</span><span><b>{x}</b><small className="mut">{k}{y ? ' · ' + y : ''}</small></span><span className="go">Find where to stream</span></a>))}</div></div>)
        : <div className="pl"><a className="pr" href={watchLink(name)} target="_blank" rel="noopener noreferrer" style={{ '--bc': C.color }}><span className="mono" aria-hidden="true">▶</span><span><b>Search adaptations of {name}</b><small className="mut">{ad.loading ? 'Looking for animated and live-action versions…' : 'Find any films or series based on this comic'}</small></span><span className="go">Search</span></a></div>}
      <p className="note">Streaming services change by country; the link shows where it is available for you.</p></Rv>
    <Ad slot="detailB" />
    {sim.length > 0 && <Rv as="section"><h2 className="sh">More from {C.name}</h2><div className="grid">{sim.slice(0, 12).map(it => <WCard key={it.title} it={it} k={key} />)}</div></Rv>}
    <Rv as="section"><h2 className="sh">Free to read</h2><FreeRead /></Rv>
  </>);
}

export function ComicDetail({ slugOverride }) {
  const { slug: sl } = useParams(), slug = slugOverride || sl, c = comic(slug), w = useWiki(c?.wiki || '-');
  const col = c ? PUBS[c.p].color : null;
  useTheme(col);
  useTitle(c ? `${c.t} Comics – Story, Where to Read & Watch | AnimeLive` : 'Comics | AnimeLive', c && c.b);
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
            <Fav big item={{ key: 'comic:' + c.slug, k: 'comic', t: c.t, img: w.data?.thumb || w.data?.img, to: `/comics/${c.slug}` }} />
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

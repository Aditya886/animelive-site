import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SERIES, iaCover, iaDetails, issueLabel, issues, pages, series } from '../library';
import { coverUrl, episodes } from '../comics';
import Ad from '../Ad';
import { Msg, Rv, useTheme, useTitle } from '../ui';

const useAsync = (fn, deps) => {
  const [s, set] = useState({ loading: true });
  useEffect(() => { let ok = true; set({ loading: true }); fn().then(d => ok && set({ data: d }), e => ok && set({ error: e })); return () => { ok = false; }; }, deps); // eslint-disable-line
  return s;
};
// <img> that walks through a list of sources, then shows `fail`.
function Img({ srcs, alt = '', className, eager, fail }) {
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [srcs[0]]); // eslint-disable-line
  if (i >= srcs.length) return fail || null;
  return <img className={className} src={srcs[i]} alt={alt} loading={eager ? 'eager' : 'lazy'} onError={() => setI(i + 1)} />;
}
const PD_NOTE = 'Vintage comics from the 1940s and 50s, now in the public domain. They reflect the attitudes of their time.';

export function Library() {
  useTheme('#e8a33d');
  useTitle('Free Comics – Read Online Free | AnimeLive', 'Read complete comics free on AnimeLive: the Pepper&Carrot fantasy webcomic and classic Golden Age superhero, horror and crime comics.');
  const pc = useAsync(episodes, []);
  return (<>
    <section className="mhead"><div><span className="kick">Free comics</span><h1 className="gt">Read comics free</h1>
      <p className="mut">Complete comics you can read right here, page by page. Every comic on this shelf is free to share, either under a Creative Commons licence or because it is in the public domain.</p></div></section>
    <Rv as="h2" className="sh">Webcomic</Rv>
    <div className="lib">
      <Link className="ser" to="/read/pc" style={{ '--sc': '#e8a33d' }}>
        <div className="sc">{pc.data ? <Img srcs={[coverUrl(pc.data.list[0])]} fail={<span>Pepper&amp;Carrot</span>} /> : <span>Pepper&amp;Carrot</span>}</div>
        <div><span className="kick">Fantasy · Comedy · {pc.data ? pc.data.list.length : 39} episodes</span><b>Pepper&amp;Carrot</b><small className="mut">A young witch and her cat in a world of potions and magic. In English, Hindi, Japanese and many more languages.</small></div>
      </Link>
    </div>
    <Rv as="h2" className="sh">Golden Age classics</Rv>
    <div className="lib">{SERIES.map(s => (
      <Link key={s.slug} className="ser" to={`/read/s/${s.slug}`} style={{ '--sc': s.color }}>
        <div className="sc"><Img srcs={[iaCover(s.ids[0])]} fail={<span>{s.title}</span>} /></div>
        <div><span className="kick">{s.genre} · {s.years}</span><b>{s.title}</b><small className="mut">{s.blurb}</small></div>
      </Link>))}</div>
    <p className="note">{PD_NOTE} Scans are hosted by the <a href="https://archive.org" rel="noopener noreferrer">Internet Archive</a>.</p>
    <Ad slot="browse" />
  </>);
}

export function Series() {
  const { slug } = useParams(), s = series(slug);
  useTheme(s?.color);
  useTitle(s ? `${s.title} Comics – Read Free Online | AnimeLive` : 'Comics | AnimeLive', s && `Read ${s.title} (${s.pub}, ${s.years}) free online. ${s.blurb}`);
  const st = useAsync(() => s ? issues(s) : Promise.reject(new Error('Series not found')), [slug]);
  if (!s) return <p>Comic not found. <Link to="/read">See all free comics</Link></p>;
  return (<>
    <section className="mhead"><div><Link className="kick back" to="/read">‹ Free comics</Link><h1 className="gt">{s.title}</h1>
      <p className="mut">{s.blurb}</p><p className="note">{s.pub} · {s.years} · {s.genre} · Public domain</p></div></section>
    <Msg s={st}>{() => <>
      <div className="issues">{st.data.list.map(x => (
        <Link key={x.id} className="iss" to={`/read/s/${s.slug}/${x.id}`}>
          <Img srcs={[iaCover(x.id)]} fail={<div className="nocov">#{x.n}</div>} />
          <b>{issueLabel(x.id)}</b>
        </Link>))}</div>
      {st.data.src === 'saved' && <p className="note">Showing our saved issue list because the archive search is busy. More issues may be available later.</p>}
    </>}</Msg>
    <p className="note">{PD_NOTE}</p>
    <Ad slot="browse" />
  </>);
}

export function Issue() {
  const { slug, id } = useParams(), s = series(slug), nav = useNavigate();
  const list = useAsync(() => s ? issues(s) : Promise.resolve({ list: [] }), [slug]);
  const pg = useAsync(() => pages(id), [id]);
  const L = list.data?.list || [], i = L.findIndex(x => x.id === id), prev = L[i - 1], next = L[i + 1];
  useTheme(s?.color);
  useTitle(s ? `${s.title} ${issueLabel(id)} – Read Free | AnimeLive` : 'Comic | AnimeLive', s && `Read ${s.title} ${issueLabel(id)} free online, page by page.`);
  useEffect(() => {
    const k = e => { if (e.key === 'ArrowRight' && next) nav(`/read/s/${slug}/${next.id}`); if (e.key === 'ArrowLeft' && prev) nav(`/read/s/${slug}/${prev.id}`); };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [prev, next]); // eslint-disable-line
  useEffect(() => scrollTo(0, 0), [id]);
  if (!s) return <p>Comic not found. <Link to="/read">See all free comics</Link></p>;
  const Nav = () => (<div className="rnav">
    {prev ? <Link className="btn" to={`/read/s/${slug}/${prev.id}`}>‹ {issueLabel(prev.id)}</Link> : <span />}
    <Link className="btn" to={`/read/s/${slug}`}>All issues</Link>
    {next ? <Link className="btn p" to={`/read/s/${slug}/${next.id}`}>{issueLabel(next.id)} ›</Link> : <span />}
  </div>);
  return (<div className="reader">
    <div className="rhead"><div><Link className="kick back" to={`/read/s/${slug}`}>‹ {s.title}</Link><h1>{issueLabel(id)}</h1></div>
      {pg.data && <span className="mut">{pg.data.length} pages</span>}</div>
    <Msg s={pg}>{() => <div className="pages">{pg.data.map((p, n) => (
      <Img key={n} className="pg" srcs={p.src} alt={`${s.title} ${issueLabel(id)}, page ${n + 1}`} eager={n < 2}
        fail={<div className="pgfail">Page {n + 1} could not load. <a href={iaDetails(id)} rel="noopener noreferrer">Open this issue on archive.org</a></div>} />))}</div>}</Msg>
    {pg.error && <p className="pgfail">This issue could not be loaded right now. <a href={iaDetails(id)} rel="noopener noreferrer">Read it on archive.org</a></p>}
    <Nav />
    <Ad slot="detailB" />
    <p className="note">{PD_NOTE} Scan from the <a href={iaDetails(id)} rel="noopener noreferrer">Internet Archive</a>.</p>
  </div>);
}

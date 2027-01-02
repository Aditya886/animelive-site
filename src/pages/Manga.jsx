import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { LISTS, mangaList, mpath } from '../manga';
import Ad from '../Ad';
import { Card, Msg, Rv, useTheme, useTitle } from '../ui';

const MG = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller'];

export function useManga(opts, deps) {
  const [s, set] = useState({ loading: true });
  useEffect(() => {
    let ok = true; set({ loading: true });
    mangaList(opts).then(d => ok && set({ data: d }), e => ok && set({ error: e }));
    return () => { ok = false; };
  }, deps); // eslint-disable-line
  return s;
}
const Grid = ({ s }) => <Msg s={s}>{() => s.data.items.length ? <>
  <div className="grid">{s.data.items.map(m => <Card key={m.id} m={m} to={mpath(m)} />)}</div>
  {s.data.source === 'kitsu' && <p className="note">Showing backup data from Kitsu while our main source is busy.</p>}
</> : <p className="mut">Nothing found. Try another name.</p>}</Msg>;

export default function Manga() {
  const { g } = useParams(), [sp] = useSearchParams(), q = sp.get('q') || '', nav = useNavigate();
  const [tab, setTab] = useState('trend');
  useTheme();
  const head = g ? `${g} manga` : q ? `Manga results for “${q}”` : 'Manga and manhwa';
  useTitle(g || q ? `${head} | AnimeLive` : 'Manga – Trending, Top Rated & Where to Read | AnimeLive',
    'Discover trending manga, manhwa and manhua, top-rated series and what is publishing now, with official places to read.');
  const s = useManga(g ? { genre: g, n: 36 } : q ? { q, n: 36 } : { list: tab }, [g, q, tab]);
  return (<>
    <section className="mhead">
      <div>
        <span className="kick">Manga · Manhwa · Manhua</span>
        <h1 className="gt">{head}</h1>
        {!g && !q && <p className="mut">Trending series, top-rated classics and what is publishing right now, with official places to read each one.</p>}
      </div>
      <form className="sf msf" onSubmit={e => { e.preventDefault(); const v = new FormData(e.target).get('q').trim(); if (v) nav('/manga?q=' + encodeURIComponent(v)); }}>
        <input name="q" defaultValue={q} placeholder="Search manga" aria-label="Search manga" />
      </form>
    </section>
    {!g && !q && <>
      <Link className="freecta" to="/read"><span className="kick">Free comics</span><b>Read complete comics free on AnimeLive</b><small>Pepper&amp;Carrot plus classic superhero, horror and crime comics, page by page.</small><span className="go d">Start reading</span></Link>
      <div className="seg dtabs" role="tablist" aria-label="Manga lists">{Object.entries(LISTS).map(([k, v]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{v.label}</button>)}</div>
    </>}
    <div className="dbody" key={g + q + tab}><Grid s={s} /></div>
    <Ad slot="browse" />
    <Rv as="h2" className="sh">Manga by genre</Rv>
    <Rv className="tiles">{MG.map((x, i) => <Link key={x} className="tile" to={`/manga/genre/${encodeURIComponent(x)}`}><i>{String(i + 1).padStart(2, '0')}</i><b>{x}</b><em aria-hidden="true">{x[0]}</em></Link>)}</Rv>
  </>);
}

import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { LISTS, clean, decorate, films, fmtDate, movie, mvpath, schedule, services, watchUrl } from '../movies';
import { titleStyle } from '../titleStyle';
import { Backdrop, Title } from './Anime';
import { Feed, useInfinite } from './ComicsHub';
import Ad from '../Ad';
import { Count, Fav, Msg, Rv, useTheme, useTitle } from '../ui';

const today = () => new Date().toISOString().slice(0, 10);
// Poster card. Unlinked (no Wikipedia page yet) releases still show, with a title card.
export function MCard({ m, color = '#f5c518' }) {
  const inner = (<>
    <div className="ccov">{m.img ? <img loading="lazy" src={m.img} alt="" /> : <div className="tcard"><span>{m.date ? fmtDate(m.date) : 'Movie'}</span><b>{clean(m.t)}</b></div>}
      {m.date && <span className="mdate">{m.date > today() ? fmtDate(m.date, { day: 'numeric', month: 'short' }) : 'Out now'}</span>}</div>
    <div className="cm"><b>{clean(m.t)}</b><small>{m.by ? m.by.split(' / ')[0] : (m.desc || '').slice(0, 50)}</small></div>
  </>);
  return m.page ? <Link className="card ccard" to={mvpath(m.page)} style={{ '--cc': color }}>{inner}</Link> : <div className="card ccard" style={{ '--cc': color }}>{inner}</div>;
}

function useSchedule(past) {
  const [s, set] = useState({ loading: true });
  useEffect(() => { let ok = true;
    schedule({ past }).then(async d => { const items = past ? d.items.filter(x => x.date <= today()).reverse().slice(0, 60) : d.items.slice(0, 120); ok && set({ data: { ...d, items } }); const dec = await decorate(items); ok && set({ data: { ...d, items: dec } }); }, e => ok && set({ error: e }));
    return () => { ok = false; }; }, [past]);
  return s;
}
// Upcoming releases grouped by month.
function Upcoming() {
  const s = useSchedule(0);
  return <Msg s={s}>{() => { const by = {}; s.data.items.forEach(m => (by[m.date.slice(0, 7)] ||= []).push(m));
    return <>{Object.entries(by).map(([mo, l]) => <section key={mo} className="mmonth"><h3 className="gh">{fmtDate(mo + '-01', { month: 'long', year: 'numeric' })}</h3><div className="grid">{l.map(m => <MCard key={m.t + m.date} m={m} />)}</div></section>)}
      {s.data.src === 'saved' && <p className="note">Showing our saved release list because the live list is busy.</p>}
      <p className="note">US theatrical and streaming release dates from Wikipedia. Dates can change; release dates in India may differ.</p></>; }}</Msg>;
}
function Recent() {
  const s = useSchedule(60);
  return <Msg s={s}>{() => <><div className="grid">{s.data.items.map(m => <MCard key={m.t + m.date} m={m} />)}</div><p className="note">Released in the last 60 days, newest first.</p></>}</Msg>;
}
function ListTab({ list, q }) {
  const [st, more] = useInfinite(off => films({ list, q, offset: off }).then(d => ({ items: d.items.map(i => ({ ...i, key: i.t })), next: d.next })), [list, q]);
  return <Feed st={st} more={more} render={m => <MCard key={m.key} m={m} color={LISTS[list]?.color} />} fallback={<p className="mut">Could not load movies right now. Please refresh in a minute.</p>} />;
}

const TABS = [['upcoming', 'Upcoming'], ['recent', 'Recently released'], ...Object.entries(LISTS).map(([k, v]) => [k, v.label]), ['all', 'All movies']];
export function Movies() {
  const [sp, setSp] = useSearchParams(), tab = sp.get('tab') || 'upcoming', q = sp.get('q') || '';
  const searchable = LISTS[tab] || tab === 'all';
  useTheme(LISTS[tab]?.color || '#f5c518');
  useTitle('Hollywood Movies – Upcoming Releases, Marvel & DC, Where to Watch | AnimeLive', 'Upcoming Hollywood movie release dates, Marvel, DC and animated films, trailers, posters and where to watch.');
  return (<>
    <section className="mhead"><div><span className="kick">Hollywood · Marvel · DC · Animated</span><h1 className="gt">Movies</h1>
      <p className="mut">Upcoming release dates, recent releases and thousands of Marvel, DC and animated films, with trailers and where to watch.</p></div>
      {searchable && <form className="sf msf" onSubmit={e => { e.preventDefault(); const v = new FormData(e.target).get('q').trim(); setSp(v ? { tab, q: v } : { tab }, { replace: true }); }}>
        <input key={tab} name="q" defaultValue={q} placeholder="Search movies" aria-label="Search movies" /></form>}
    </section>
    <div className="seg dtabs ctabs" role="tablist" aria-label="Movie lists">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setSp(k === 'upcoming' ? {} : { tab: k }, { replace: true })}>{l}</button>)}</div>
    <div className="dbody" key={tab + q}>{tab === 'upcoming' ? <Upcoming /> : tab === 'recent' ? <Recent /> : <ListTab list={tab} q={q} />}</div>
    <Ad slot="browse" />
  </>);
}

export function MovieDetail() {
  const { title } = useParams(), page = decodeURIComponent(title).replace(/_/g, ' ');
  const [s, set] = useState({ loading: true }), [play, setPlay] = useState(false);
  useEffect(() => { let ok = true; set({ loading: true }); setPlay(false); movie(page).then(d => ok && set({ data: d }), e => ok && set({ error: e })); return () => { ok = false; }; }, [page]);
  const m = s.data, name = clean(m?.title || page);
  useTheme('#f5c518');
  useTitle(`${name} – release date, trailer & where to watch | AnimeLive`, m?.text?.slice(0, 155));
  const ts = useMemo(() => titleStyle(m?.genres?.map(g => g.replace(/ film$/, '')) || [], name.length, name), [name, m?.genres]); // eslint-disable-line
  return <Msg s={s}>{() => { const soon = m.date && m.date > today(), go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    const specs = [['Release', m.date ? fmtDate(m.date) + (soon ? ' (upcoming)' : '') : null], ['Director', m.director], ['Runtime', m.runtime ? `${m.runtime} min` : null], ['Genres', m.genres?.map(g => g.replace(/ film$/, '')).join(', ')]].filter(([, v]) => v);
    return (<>
      {m.img && <Backdrop img={m.img} />}
      <section className="dh">
        <div className="dbanner brk"><div className={'dbimg' + (m.img ? '' : ' nob')} style={m.img ? { backgroundImage: `url(${m.img})` } : { background: 'linear-gradient(120deg,#f5c518,#0a0a18)' }} /><i className="scan" /></div>
        <div className="dmain">
          <div className="holow brk"><div className="poster-img hp ccov" style={{ '--cc': '#f5c518' }}>{m.img ? <img src={m.img} alt={name} /> : <div className="tcard"><span>Movie</span><b>{name}</b></div>}</div></div>
          <div className="dinfo">
            <div className="chips">{(m.genres || []).map(g => <span key={g}>{g.replace(/ film$/, '')}</span>)}{soon && <span>Coming soon</span>}</div>
            <Title t={name} ts={ts} />
            <dl className="specs">{specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            {soon && <div className="next"><span>Releases in</span><Count t={new Date(m.date + 'T00:00:00').getTime()} /></div>}
            <div className="dcta"><Fav big item={{ key: 'movie:' + m.title, k: 'movie', t: name, img: m.img, to: mvpath(m.title), date: m.date }} />{m.trailer ? <button className="btn p" onClick={() => { setPlay(true); go('trailer'); }}>▶ Watch trailer</button>
              : <a className="btn p" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(name + ' official trailer')}`} target="_blank" rel="noopener noreferrer">▶ Find the trailer</a>}<button className="btn" onClick={() => go('watch')}>Where to watch</button></div>
          </div>
        </div>
      </section>
      <Rv as="section" id="story" className="story"><div><h2 className="sh">Story</h2><p className="prose">{m.text}</p>
        {m.url && <p className="note">Summary from <a href={m.url} rel="noopener noreferrer">Wikipedia</a>, available under <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener noreferrer license">CC BY-SA 4.0</a>.</p>}</div></Rv>
      {m.trailer && <Rv as="section" id="trailer" className="anchor"><h2 className="sh">Trailer</h2>
        <div className="trailer">{play ? <iframe title={`${name} trailer`} src={`https://www.youtube-nocookie.com/embed/${m.trailer}?autoplay=1`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          : <button className="fwp" onClick={() => setPlay(true)} aria-label="Play trailer"><img loading="lazy" src={`https://i.ytimg.com/vi/${m.trailer}/hqdefault.jpg`} alt="" /><span className="play">▶</span></button>}</div></Rv>}
      <Rv as="section" id="watch" className="anchor"><h2 className="sh">Where to watch</h2>
        <div className="pl">
          {soon && <div className="pr" style={{ '--bc': '#f5c518' }}><span className="mono" aria-hidden="true">🎬</span><span><b>Coming {fmtDate(m.date)}</b><small className="mut">US release date. Check local cinemas or the streaming service closer to release.</small></span></div>}
          <a className="pr" href={watchUrl(name)} target="_blank" rel="noopener noreferrer" style={{ '--bc': '#ffd400' }}><span className="mono" aria-hidden="true">J</span><span><b>Check which service has it</b><small className="mut">JustWatch shows every streaming, rent and buy option in your country</small></span><span className="go d">Check now</span></a>
        </div>
        <h3 className="gh">Streaming services</h3>
        <div className="pl">{services(name).filter(x => !x.free).map(p => <a key={p.n} className="pr" href={p.href} target="_blank" rel="noopener noreferrer" style={{ '--bc': p.bc }}><span className="mono" aria-hidden="true">{p.n[0]}</span><span><b>{p.n}</b><small className="mut">{p.a}</small></span><span className="go">Search</span></a>)}</div>
        <h3 className="gh">Free and legal</h3>
        <div className="pl">{services(name).filter(x => x.free).map(p => <a key={p.n} className="pr" href={p.href} target="_blank" rel="noopener noreferrer" style={{ '--bc': p.bc }}><span className="mono" aria-hidden="true">{p.n[0]}</span><span><b>{p.n}</b><small className="mut">{p.a}</small></span><span className="go">{p.go || 'Search'}</span></a>)}
          <a className="pr" href={`https://www.google.com/search?q=${encodeURIComponent(name + ' movie showtimes')}`} target="_blank" rel="noopener noreferrer" style={{ '--bc': '#4285f4' }}><span className="mono" aria-hidden="true">G</span><span><b>Showtimes near you</b><small className="mut">Cinemas and tickets via Google</small></span><span className="go">Search</span></a>
</div>
        <p className="note">We only link to official, licensed services. Each link searches that service; a title may not be on every one, and availability changes by country.</p></Rv>
      <Ad slot="detailB" />
    </>); }}</Msg>;
}

// Home page strip: next releases.
export function MovieRail() {
  const s = useSchedule(0);
  if (s.error || (s.data && !s.data.items.length)) return null;
  return (<Rv as="section" className="mrail">
    <div className="rhd"><h2 className="sh">Upcoming movie releases</h2><Link className="btn" to="/movies">All movies</Link></div>
    <Msg s={s}>{() => <div className="grid">{s.data.items.filter(m => m.page).slice(0, 12).map(m => <MCard key={m.t + m.date} m={m} />)}</div>}</Msg>
  </Rv>);
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { gql, name } from '../api';
import { decorate, fmtDate, mvpath, schedule, clean } from '../movies';
import Ad from '../Ad';
import { Count, Msg, Rv, useTheme, useTitle } from '../ui';
import { px } from '../img';

// Short live countdown for cards: "12d 04h 33m".
export function Mini({ t }) {
  const [n, set] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => set(Date.now()), 30000); return () => clearInterval(i); }, []);
  const s = Math.max(0, t - n) / 1000, d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  return <span className="mini">{s <= 0 ? 'Out now' : d > 0 ? `${d}d ${String(h).padStart(2, '0')}h` : `${h}h ${String(m).padStart(2, '0')}m`}</span>;
}
const at = (y, m, d) => (y && m && d ? new Date(y, m - 1, d).getTime() : null);
const UQ = `query{Page(perPage:40){media(type:ANIME,status:NOT_YET_RELEASED,sort:[POPULARITY_DESC],isAdult:false){id title{romaji english} coverImage{large color} format startDate{year month day} season seasonYear nextAiringEpisode{airingAt episode}}}}`;
const SQ = `query{Page(perPage:40){media(type:ANIME,status:RELEASING,sort:[POPULARITY_DESC],isAdult:false){id title{romaji english} coverImage{large color} format nextAiringEpisode{airingAt episode}}}}`;

function useLoad(fn) {
  const [s, set] = useState({ loading: true });
  useEffect(() => { let ok = true; fn().then(d => ok && set({ data: d }), e => ok && set({ error: e })); return () => { ok = false; }; }, []); // eslint-disable-line
  return s;
}
// One card. `t` = exact time (ms) or null when only month/year is known.
function CCard({ to, img, title, sub, t, label, color }) {
  return (<Link className="card ccard cdc" to={to} style={{ '--cc': color || 'var(--a)' }}>
    <div className="ccov">{img ? <img loading="lazy" src={img} alt="" /> : <div className="tcard"><b>{title}</b></div>}<span className="mdate">{t ? <Mini t={t} /> : label}</span></div>
    <div className="cm"><b>{title}</b><small>{sub}</small></div>
  </Link>);
}

export default function Countdown() {
  useTheme('#ff4d6d');
  useTitle('Countdown – Upcoming Anime Release Dates, New Episodes & Movie Countdowns | AnimeLive', 'Live countdowns to upcoming anime premieres, the next episode of popular anime and upcoming Hollywood, Marvel and DC movies.');
  const up = useLoad(() => gql(UQ).then(d => d.Page.media));
  const ep = useLoad(() => gql(SQ).then(d => d.Page.media.filter(m => m.nextAiringEpisode).sort((a, b) => a.nextAiringEpisode.airingAt - b.nextAiringEpisode.airingAt)));
  const mv = useLoad(() => schedule().then(d => decorate(d.items.filter(x => x.page).slice(0, 60))).then(l => l.filter(x => x.img).slice(0, 24)));
  const first = ep.data?.[0];
  return (<>
    <section className="mhead"><div><span className="kick">Live countdowns</span><h1 className="gt">Anime countdown</h1>
      <p className="mut">When does it come out? Live countdowns to the next episodes of popular anime, upcoming anime premieres and new movies.</p></div></section>
    {first && <Rv as="section" className="cdhero"><span className="kick">Next big episode</span><h2>{name(first)} · Episode {first.nextAiringEpisode.episode}</h2>
      <Count t={first.nextAiringEpisode.airingAt * 1000} /><Link className="btn p" to={`/anime/${first.id}`}>Details &amp; where to watch</Link></Rv>}
    <Rv as="h2" className="sh">Next episodes</Rv>
    <Msg s={ep}>{() => !ep.data.length ? <p className="mut">No episodes are scheduled right now.</p> : <div className="grid">{ep.data.slice(0, 18).map(m => <CCard key={m.id} to={`/anime/${m.id}`} img={px(m.coverImage.large, 320)} color={m.coverImage.color} title={name(m)} sub={`Episode ${m.nextAiringEpisode.episode} · ${new Date(m.nextAiringEpisode.airingAt * 1000).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`} t={m.nextAiringEpisode.airingAt * 1000} />)}</div>}</Msg>
    <Rv as="h2" className="sh">Upcoming anime</Rv>
    <Msg s={up}>{() => <div className="grid">{up.data.map(m => { const sd = m.startDate || {}, t = m.nextAiringEpisode ? m.nextAiringEpisode.airingAt * 1000 : at(sd.year, sd.month, sd.day);
      const label = sd.year ? (sd.month ? fmtDate(`${sd.year}-${String(sd.month).padStart(2, '0')}-01`, { month: 'short', year: 'numeric' }) : String(sd.year)) : 'TBA';
      return <CCard key={m.id} to={`/anime/${m.id}`} img={px(m.coverImage.large, 320)} color={m.coverImage.color} title={name(m)} sub={t ? new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : `Expected ${label}`} t={t} label={label} />; })}</div>}</Msg>
    <Ad slot="browse" />
    <Rv as="h2" className="sh">Upcoming movies</Rv>
    <Msg s={mv}>{() => <div className="grid">{mv.data.map(m => <CCard key={m.t + m.date} to={mvpath(m.page)} img={m.img} title={clean(m.t)} sub={fmtDate(m.date)} t={new Date(m.date + 'T00:00:00').getTime()} color="#f5c518" />)}</div>}</Msg>
    <p className="note">Episode times are shown in your time zone. Movie dates are US release dates and can change.</p>
  </>);
}

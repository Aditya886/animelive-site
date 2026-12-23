import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { gql } from '../api';
import { gcal, ics, remove, useMyList } from '../mylist';
import { fmtDate } from '../movies';
import { Mini } from './Countdown';
import { useTheme, useTitle } from '../ui';

const KINDS = [['all', 'All'], ['anime', 'Anime'], ['manga', 'Manga'], ['movie', 'Movies'], ['cartoon', 'Cartoons'], ['comic', 'Comics']];
const SITE = 'https://animelive.cc';

// Next episodes of saved anime + upcoming saved movies, soonest first.
function useSchedule(list) {
  const ids = list.filter(x => x.k === 'anime' && x.aid).map(x => x.aid), [eps, set] = useState({ loading: !!ids.length, items: [] });
  useEffect(() => { if (!ids.length) { set({ items: [] }); return; } let ok = true;
    gql(`query($ids:[Int]){Page(perPage:50){media(id_in:$ids,type:ANIME){id title{romaji english} coverImage{large} nextAiringEpisode{airingAt episode}}}}`, { ids })
      .then(d => ok && set({ items: d.Page.media.filter(m => m.nextAiringEpisode).map(m => ({ key: 'a' + m.id, t: m.title.english || m.title.romaji, img: m.coverImage.large, to: `/anime/${m.id}`, at: m.nextAiringEpisode.airingAt * 1000, what: `Episode ${m.nextAiringEpisode.episode}` })) }), () => ok && set({ items: [], error: true }));
    return () => { ok = false; }; }, [ids.join()]); // eslint-disable-line
  const now = new Date().toISOString().slice(0, 10);
  const movies = list.filter(x => x.k === 'movie' && x.date && x.date >= now).map(x => ({ key: x.key, t: x.t, img: x.img, to: x.to, at: new Date(x.date + 'T00:00:00').getTime(), what: 'Release day', allDay: true }));
  return { ...eps, items: [...eps.items, ...movies].sort((a, b) => a.at - b.at) };
}

export default function MyList() {
  const list = useMyList(), [k, setK] = useState('all'), sch = useSchedule(list);
  useTheme('#ff4d8d');
  useTitle('My List – Saved Anime, Manga, Movies & Comics | AnimeLive', 'Your saved anime, manga, movies and comics with a personal episode schedule and calendar reminders.');
  const shown = k === 'all' ? list : list.filter(x => x.k === k);
  return (<>
    <section className="mhead"><div><span className="kick">Saved on this device</span><h1 className="gt">My List</h1>
      <p className="mut">Tap ♡ on any anime, manga, movie or comic to save it here. Your next episodes appear in your own schedule, and you can add reminders to your phone's calendar. No account needed.</p></div></section>
    {list.length === 0 ? <div className="empty"><b>Your list is empty</b><p className="mut">Start with what's trending and tap ♡ on the shows you like.</p><p className="dcta"><Link className="btn p" to="/">Trending anime</Link><Link className="btn" to="/manga">Manga</Link><Link className="btn" to="/movies">Movies</Link></p></div> : <>
      <h2 className="sh">My schedule</h2>
      {sch.loading ? <div className="skels"><i /><i /></div> : sch.items.length ? <div className="mysch">{sch.items.map(e => (
        <div key={e.key} className="myrow">
          <Link to={e.to} className="myimg">{e.img ? <img src={e.img} alt="" loading="lazy" /> : null}</Link>
          <div className="myinfo"><Link to={e.to}><b>{e.t}</b></Link><small className="mut">{e.what} · {e.allDay ? new Date(e.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : new Date(e.at).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small></div>
          <span className="mdue"><Mini t={e.at} /></span>
          <span className="myact">
            <button className="btn" onClick={() => ics({ title: `${e.t} – ${e.what}`, start: e.at, url: SITE + e.to, allDay: e.allDay })}>📅 Add to calendar</button>
            {!e.allDay && <a className="btn" href={gcal({ title: `${e.t} – ${e.what}`, start: e.at, url: SITE + e.to })} target="_blank" rel="noopener noreferrer">Google Calendar</a>}
          </span>
        </div>))}</div>
        : <p className="mut">{sch.error ? 'Could not load your schedule right now. Please refresh in a minute.' : 'None of your saved anime has a new episode scheduled, and no saved movie is coming soon.'}</p>}
      <div className="seg dtabs ctabs" role="tablist" aria-label="Saved types">{KINDS.map(([v, l]) => { const n = v === 'all' ? list.length : list.filter(x => x.k === v).length;
        return <button key={v} role="tab" aria-selected={k === v} className={k === v ? 'on' : ''} onClick={() => setK(v)}>{l} {n > 0 && <small>({n})</small>}</button>; })}</div>
      <div className="grid">{shown.map(x => (
        <div key={x.key} className="card ccard mycard">
          <Link to={x.to}><div className="ccov">{x.img ? <img loading="lazy" src={x.img} alt="" /> : <div className="tcard"><span>{x.k}</span><b>{x.t}</b></div>}</div>
            <div className="cm"><b>{x.t}</b><small>{{ anime: 'Anime', manga: 'Manga', movie: 'Movie', cartoon: 'Cartoon', comic: 'Comic' }[x.k]}{x.date ? ' · ' + fmtDate(x.date) : ''}</small></div></Link>
          <button className="favb on" onClick={() => remove(x.key)} aria-label={`Remove ${x.t} from My List`} title="Remove">♥</button>
        </div>))}</div>
      <p className="note">My List is saved in this browser only. Clearing your browser data removes it.</p>
    </>}
  </>);
}

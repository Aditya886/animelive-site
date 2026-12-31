import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MF, name } from '../api';
import Ad from '../Ad';
import { Msg, useGql, useTheme, useTitle } from '../ui';
import { px } from '../img';

// Seven days of new episodes, grouped by day in the visitor's own time zone.
const F = `airingSchedules(airingAt_greater:$a,airingAt_lesser:$b,sort:TIME){airingAt episode media{${MF} isAdult countryOfOrigin}}`;
const Q = `query($a:Int,$b:Int){${[1, 2, 3, 4, 5].map(n => `p${n}:Page(page:${n},perPage:50){${F}}`).join(' ')}}`;
export default function Schedule() {
  useTheme('#22d3a5');
  useTitle('Anime Schedule Today & This Week | AnimeLive');
  const [d0] = useState(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }), [now, tick] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => tick(Date.now()), 60000); return () => clearInterval(t); }, []);
  const days = [...Array(7)].map((_, i) => new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i)), end = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + 7);
  const a = Math.floor(d0 / 1000) - 1, s = useGql(Q, { a, b: Math.floor(end / 1000) }, [a]);
  const label = (d, i) => `${i === 0 ? 'Today, ' : i === 1 ? 'Tomorrow, ' : ''}${d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}`;
  return (<>
    <section className="mhead"><div><span className="kick">Episode release times</span><h1 className="gt">Anime schedule today and this week</h1>
      <p className="mut">Every new anime episode for the next seven days, shown in your time zone.</p></div></section>
    <Msg s={s}>{() => {
      const all = Object.values(s.data).flatMap(p => p.airingSchedules).filter(x => !x.media.isAdult && x.media.countryOfOrigin === 'JP');
      return days.map((d, i) => { const l = all.filter(x => new Date(x.airingAt * 1000).toDateString() === d.toDateString());
        return (<section key={i} className="schday"><h2 className="sh">{label(d, i)}</h2>
          {l.length ? <div className="tl">{l.map(x => { const t = x.airingAt * 1000, m = x.media, past = t < now;
            return (<Link key={x.airingAt + '-' + m.id} className={'ti' + (past ? ' past' : '')} to={`/anime/${m.id}`} style={m.coverImage.color ? { '--cc': m.coverImage.color } : undefined}>
              <span className="dot" /><time dateTime={new Date(t).toISOString()}>{new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
              <span className="tc"><img loading="lazy" decoding="async" src={px(m.coverImage.large, 120)} width="40" height="56" alt="" /><span><b>{name(m)}</b><span className="mut">Episode {x.episode}</span></span>{past && <span className="badge">aired</span>}</span></Link>); })}</div>
            : <p className="mut">No new episodes listed for this day.</p>}
          {i === 1 && <Ad slot="browse" />}</section>); });
    }}</Msg>
  </>);
}

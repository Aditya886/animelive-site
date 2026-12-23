// "Play here": shows what an official YouTube channel has for a title and plays it on our site.
import { useEffect, useState } from 'react';
import Player from './Player';
import { findOnChannel, lang, latest, nice, seriesFor, thumb } from './watchfree';

export default function ChannelPlay({ k, title, name, color, href, limit = 12 }) {
  const [s, set] = useState({ loading: true }), [v, setV] = useState(null);
  useEffect(() => { let ok = true; set({ loading: true });
    // 1) live channel search  2) backup: saved full series for this title + the channel's latest uploads that mention it
    const backup = async () => {
      const ser = seriesFor(title).filter(x => x.ch === k).map(x => ({ list: x.list, t: `[${x.lang}] ${x.t}`, v: x.v }));
      let feed = [];
      try { const words = title.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2); feed = (await latest(k)).items.filter(v => words.length && words.every(w => v.t.toLowerCase().includes(w))); } catch { /* none */ }
      return [...ser, ...feed];
    };
    findOnChannel(k, title).catch(() => null).then(async d => (d && d.length ? d : backup())).then(d => ok && set({ data: d }), () => ok && set({ data: [] }));
    return () => { ok = false; }; }, [k, title]);
  if (s.loading) return <div className="cplay"><div className="skels"><i /><i /><i /></div></div>;
  const items = s.data || [];
  if (!items.length) return <div className="cplay"><p className="mut">{name} doesn't have free episodes of this title right now. <a href={href} target="_blank" rel="noopener noreferrer">Check on YouTube</a></p></div>;
  const lists = items.filter(x => x.list), vids = items.filter(x => x.id);
  return (<div className="cplay">
    <div className="vgrid">{[...lists, ...vids].slice(0, limit).map(x => (
      <button key={x.list || x.id} className="vcard" onClick={() => setV(x)} style={{ '--cc': color }}>
        <span className="vth">{x.id || x.v ? <img loading="lazy" src={thumb(x.id || x.v)} alt="" /> : <span className="plth"><b>▶ Full series</b></span>}<span className="play">▶</span>{lang(x.t) && <span className="vlang">{lang(x.t)}</span>}{x.list && <span className="vfull">Playlist</span>}</span>
        <b>{nice(x.t)}</b><small className="mut">Official · {name}</small></button>))}</div>
    <p className="note">Plays here from the official {name} channel. <a href={href} target="_blank" rel="noopener noreferrer">See more on YouTube</a></p>
    {v && <Player v={v} onClose={() => setV(null)} />}
  </div>);
}

// "Play here": shows what an official YouTube channel has for a title and plays it on our site.
import { useEffect, useState } from 'react';
import Player from './Player';
import { findOnChannel, lang, nice, thumb } from './watchfree';

export default function ChannelPlay({ k, title, name, color, href, limit = 12 }) {
  const [s, set] = useState({ loading: true }), [v, setV] = useState(null);
  useEffect(() => { let ok = true; set({ loading: true }); findOnChannel(k, title).then(d => ok && set({ data: d }), e => ok && set({ error: e })); return () => { ok = false; }; }, [k, title]);
  if (s.loading) return <div className="cplay"><div className="skels"><i /><i /><i /></div></div>;
  const items = s.data || [];
  if (s.error || !items.length) return <div className="cplay"><p className="mut">{s.error ? `Could not search ${name} right now.` : `${name} has nothing for this title yet.`} <a href={href} target="_blank" rel="noopener noreferrer">Check on YouTube</a></p></div>;
  const lists = items.filter(x => x.list), vids = items.filter(x => x.id);
  return (<div className="cplay">
    <div className="vgrid">{[...lists, ...vids].slice(0, limit).map(x => (
      <button key={x.list || x.id} className="vcard" onClick={() => setV(x)} style={{ '--cc': color }}>
        <span className="vth">{x.id ? <img loading="lazy" src={thumb(x.id)} alt="" /> : <span className="plth"><b>▶ Full series</b></span>}<span className="play">▶</span>{lang(x.t) && <span className="vlang">{lang(x.t)}</span>}{x.list && <span className="vfull">Playlist</span>}</span>
        <b>{nice(x.t)}</b><small className="mut">Official · {name}</small></button>))}</div>
    <p className="note">Plays here from the official {name} channel. <a href={href} target="_blank" rel="noopener noreferrer">See more on YouTube</a></p>
    {v && <Player v={v} onClose={() => setV(null)} />}
  </div>);
}

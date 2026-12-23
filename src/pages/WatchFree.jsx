import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CHANNELS, CREATORS, chanSearch, chanUrl, isEpisode, lang, latest, nice, thumb } from '../watchfree';
import { FreeWatch } from './ComicsHub';
import Ad from '../Ad';
import { Rv, useTheme, useTitle } from '../ui';

// Player: shows the thumbnail until clicked, then plays with YouTube's privacy-mode embed. A link to YouTube is always there.
export function Player({ v, onClose }) {
  return (<div className="ytp" role="dialog" aria-label={nice(v.t)} onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="ytbox">
      <div className="ytframe"><iframe title={nice(v.t)} src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /></div>
      <div className="ytbar"><b>{nice(v.t)}</b><span><a className="btn" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">Open on YouTube</a><button className="btn" onClick={onClose}>Close</button></span></div>
    </div>
  </div>);
}
function VCard({ v, ch, onPlay }) {
  const l = lang(v.t);
  return (<button className="vcard" onClick={() => onPlay(v)} style={{ '--cc': ch.color }}>
    <span className="vth"><img loading="lazy" src={thumb(v.id)} alt="" /><span className="play">▶</span>{l && <span className="vlang">{l}</span>}</span>
    <b>{nice(v.t)}</b><small className="mut">{ch.n} · {v.d}</small>
  </button>);
}
function useFeeds(keys) {
  const [s, set] = useState({});
  useEffect(() => { let ok = true; keys.forEach(k => latest(k).then(d => ok && set(x => ({ ...x, [k]: d })))); return () => { ok = false; }; }, [keys.join()]); // eslint-disable-line
  return s;
}
function Feed({ k, ch, data, filter, onPlay, limit = 15 }) {
  if (!data) return <div className="skels"><i /><i /><i /><i /></div>;
  const items = data.items.filter(filter || (() => true)).slice(0, limit);
  return (<section className="chsec">
    <div className="rhd"><div><h3 className="gh" style={{ color: ch.color }}>{ch.n}</h3><small className="mut">{ch.a}</small></div><a className="btn" href={chanUrl(k, 'playlists')} target="_blank" rel="noopener noreferrer">All series on YouTube</a></div>
    {items.length ? <div className="vgrid">{items.map(v => <VCard key={v.id} v={v} ch={ch} onPlay={onPlay} />)}</div> : <p className="mut">Nothing new here right now. <a href={chanUrl(k)} target="_blank" rel="noopener noreferrer">Open the channel</a></p>}
    {data.src === 'saved' && <p className="note">Showing saved episodes; the newest list is loading slowly. <a href={chanUrl(k)} target="_blank" rel="noopener noreferrer">See the latest on YouTube</a>.</p>}
  </section>);
}

const TABS = [['hindi', 'Hindi & Indian dubs'], ['latest', 'Latest episodes'], ['youtubers', 'Anime YouTubers'], ['cartoons', 'Classic cartoons']];
export default function WatchFree() {
  const [sp, setSp] = useSearchParams(), tab = sp.get('tab') || 'hindi', [v, setV] = useState(null);
  useTheme('#e5384f');
  useTitle('Watch Anime Free Online – Official Hindi Dubbed Anime Episodes | AnimeLive', 'Watch anime free and legally: official full episodes in Hindi, Tamil, Telugu and English from Muse India, Ani-One India and Muse Asia, plus anime YouTubers and classic cartoons.');
  const feeds = useFeeds(tab === 'youtubers' ? Object.keys(CREATORS) : Object.keys(CHANNELS));
  useEffect(() => { const k = e => e.key === 'Escape' && setV(null); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const dub = x => /hindi|tamil|telugu/i.test(x.t) && isEpisode(x.t);
  return (<>
    <section className="mhead"><div><span className="kick">Free · Official · Legal</span><h1 className="gt">Watch anime free</h1>
      <p className="mut">Full anime episodes, free and official, from the licensed YouTube channels in India, in Hindi, Tamil, Telugu and English. Plus the best anime YouTubers. Everything plays right here.</p></div></section>
    <div className="seg dtabs ctabs" role="tablist" aria-label="Free video lists">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setSp(k === 'hindi' ? {} : { tab: k }, { replace: true })}>{l}</button>)}</div>
    <div className="dbody" key={tab}>
      {tab === 'hindi' && ['museindia', 'anione'].map(k => <Feed key={k} k={k} ch={CHANNELS[k]} data={feeds[k]} filter={dub} onPlay={setV} />)}
      {tab === 'latest' && Object.entries(CHANNELS).map(([k, ch]) => <Feed key={k} k={k} ch={ch} data={feeds[k]} filter={x => isEpisode(x.t)} onPlay={setV} />)}
      {tab === 'youtubers' && Object.entries(CREATORS).map(([k, ch]) => <Feed key={k} k={k} ch={ch} data={feeds[k]} limit={8} onPlay={setV} />)}
      {tab === 'cartoons' && <FreeWatch />}
    </div>
    <Ad slot="browse" />
    <Rv as="section"><h2 className="sh">Find a show on the free channels</h2>
      <form className="sf msf" onSubmit={e => { e.preventDefault(); const q = new FormData(e.target).get('q').trim(); if (q) window.open(chanSearch('anione', q), '_blank', 'noopener'); }}><input name="q" placeholder="e.g. Blue Lock" aria-label="Search free anime" /></form>
      <p className="note">Searches the official Ani-One India channel. You can also search <a href={chanUrl('museindia', 'search')} target="_blank" rel="noopener noreferrer">Muse India</a> and <a href={chanUrl('museasia', 'search')} target="_blank" rel="noopener noreferrer">Muse Asia</a>. All videos belong to their channels and play with YouTube's own player. Some episodes are limited to certain countries.</p>
    </Rv>
    {v && <Player v={v} onClose={() => setV(null)} />}
  </>);
}

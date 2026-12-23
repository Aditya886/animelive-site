import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CHANNELS, CREATORS, SERIES, TOONS, chanUrl, isEpisode, lang, latest, nice, thumb } from '../watchfree';
import { FreeWatch } from './ComicsHub';
import Ad from '../Ad';
import Player from '../Player';
import { useTheme, useTitle } from '../ui';

function SCard({ s, onPlay }) {
  const ch = CHANNELS[s.ch];
  return (<button className="vcard scardv" onClick={() => onPlay(s)} style={{ '--cc': s.lang === 'Hindi' ? '#ff7a1a' : ch.color }}>
    <span className="vth"><img loading="lazy" src={thumb(s.v)} alt="" /><span className="play">▶</span><span className="vlang">{s.lang}</span><span className="vfull">Full series</span></span>
    <b>{s.t}</b><small className="mut">{ch.n}</small>
  </button>);
}
function Series({ onPlay }) {
  const [f, setF] = useState('all'), list = SERIES.filter(s => f === 'all' || s.lang === f);
  return (<section className="chsec">
    <div className="seg mini-seg" role="group" aria-label="Language">{[['all', 'All'], ['Hindi', 'Hindi dub'], ['English sub', 'English sub']].map(([k, l]) => <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l}</button>)}</div>
    <div className="vgrid">{list.map(s => <SCard key={s.list} s={s} onPlay={onPlay} />)}</div>
    <p className="note">Complete official series from Muse India, Ani-One India and Muse Asia. Press play to watch from episode 1; the playlist button in the player jumps to any episode.</p>
  </section>);
}
export function VCard({ v, ch, onPlay, plain }) {
  const l = !plain && lang(v.t);
  return (<button className="vcard" onClick={() => onPlay(v)} style={{ '--cc': ch.color }}>
    <span className="vth"><img loading="lazy" src={thumb(v.id)} alt="" /><span className="play">▶</span>{l && <span className="vlang">{l}</span>}</span>
    <b>{nice(v.t)}</b><small className="mut">{ch.n} · {v.d}</small>
  </button>);
}
export function useFeeds(keys, snap) {
  const [s, set] = useState({});
  useEffect(() => { let ok = true; keys.forEach(k => latest(k, snap).then(d => ok && set(x => ({ ...x, [k]: d })))); return () => { ok = false; }; }, [keys.join()]); // eslint-disable-line
  return s;
}
export function Feed({ k, ch, data, filter, onPlay, limit = 15, href, cta = 'All series on YouTube', plain }) {
  const url = href || chanUrl(k);
  if (!data) return <div className="skels"><i /><i /><i /><i /></div>;
  const items = data.items.filter(filter || (() => true)).slice(0, limit);
  return (<section className="chsec">
    <div className="rhd"><div><h3 className="gh" style={{ color: ch.color }}>{ch.n}</h3><small className="mut">{ch.a}</small></div><a className="btn" href={href ? href : chanUrl(k, 'playlists')} target="_blank" rel="noopener noreferrer">{cta}</a></div>
    {items.length ? <div className="vgrid">{items.map(v => <VCard key={v.id} v={v} ch={ch} onPlay={onPlay} plain={plain} />)}</div> : <p className="mut">Nothing new here right now. <a href={url} target="_blank" rel="noopener noreferrer">Open the channel</a></p>}
    {data.src === 'saved' && <p className="note">Showing saved videos; the newest list is loading slowly. <a href={url} target="_blank" rel="noopener noreferrer">See the latest on YouTube</a>.</p>}
  </section>);
}

const TABS = [['series', 'Full series'], ['hindi', 'New Hindi & Indian dubs'], ['latest', 'New episodes'], ['cartoons', 'Cartoons'], ['youtubers', 'Anime YouTubers']];
export default function WatchFree() {
  const [sp, setSp] = useSearchParams(), tab = sp.get('tab') || 'series', [v, setV] = useState(null);
  useTheme('#e5384f');
  useTitle('Watch Anime & Cartoons Free Online – Official Hindi Dubbed Anime Episodes | AnimeLive', 'Watch anime and cartoons free and legally: official full episodes in Hindi, Tamil, Telugu and English from Muse India and Ani-One India, plus Pogo, Chhota Bheem, Cartoon Network, Nickelodeon and Looney Tunes.');
  const feeds = useFeeds(tab === 'series' ? [] : tab === 'cartoons' ? Object.keys(TOONS) : tab === 'youtubers' ? Object.keys(CREATORS) : Object.keys(CHANNELS));
  const dub = x => /hindi|tamil|telugu/i.test(x.t) && isEpisode(x.t);
  return (<>
    <section className="mhead"><div><span className="kick">Free · Official · Legal</span><h1 className="gt">Watch anime &amp; cartoons free</h1>
      <p className="mut">Full anime episodes and cartoons, free and official, from licensed YouTube channels: Hindi, Tamil, Telugu and English anime, plus Pogo, Chhota Bheem, Cartoon Network, Nickelodeon and Looney Tunes. Everything plays right here.</p></div></section>
    <div className="seg dtabs ctabs" role="tablist" aria-label="Free video lists">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setSp(k === 'series' ? {} : { tab: k }, { replace: true })}>{l}</button>)}</div>
    <div className="dbody" key={tab}>
      {tab === 'series' && <Series onPlay={setV} />}
      {tab === 'hindi' && ['museindia', 'anione'].map(k => <Feed key={k} k={k} ch={CHANNELS[k]} data={feeds[k]} filter={dub} onPlay={setV} />)}
      {tab === 'latest' && Object.entries(CHANNELS).map(([k, ch]) => <Feed key={k} k={k} ch={ch} data={feeds[k]} filter={x => isEpisode(x.t)} onPlay={setV} />)}
      {tab === 'youtubers' && Object.entries(CREATORS).map(([k, ch]) => <Feed key={k} k={k} ch={ch} data={feeds[k]} limit={8} onPlay={setV} />)}
      {tab === 'cartoons' && <>
        <h2 className="sh">Hindi cartoons</h2>{Object.entries(TOONS).filter(([, c]) => c.in).map(([k, ch]) => <Feed key={k} k={k} ch={ch} data={feeds[k]} limit={8} onPlay={setV} />)}
        <h2 className="sh">Cartoon Network, Nickelodeon &amp; more</h2>{Object.entries(TOONS).filter(([, c]) => !c.in).map(([k, ch]) => <Feed key={k} k={k} ch={ch} data={feeds[k]} limit={8} onPlay={setV} />)}
        <h2 className="sh">Classic cartoons (public domain)</h2><FreeWatch />
      </>}
    </div>
    <Ad slot="browse" />
    <p className="note">All videos belong to their official channels and play with YouTube's own player. A few episodes are limited to certain countries; if one does not play, use "Open on YouTube".</p>
    {v && <Player v={v} onClose={() => setV(null)} />}
  </>);
}

import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { VCATS, VLOGGERS, VSNAP, vloggersIn, vlogUrl } from '../vlogs';
import { Feed, useFeeds } from './WatchFree';
import Ad from '../Ad';
import Player from '../Player';
import { useTheme, useTitle } from '../ui';

const noShorts = x => !/#shorts?\b/i.test(x.t);

export default function Vlogs() {
  const [sp, setSp] = useSearchParams(), cat = VCATS.some(([k]) => k === sp.get('c')) ? sp.get('c') : 'top';
  const [hindi, setHindi] = useState(false), [v, setV] = useState(null);
  const [, label, blurb] = VCATS.find(([k]) => k === cat);
  const list = vloggersIn(cat).filter(([, x]) => !hindi || x.in);
  const feeds = useFeeds(list.map(([k]) => k), VSNAP);
  useTheme('#ff3d7f');
  useTitle(cat === 'top' ? 'Top YouTube Vloggers – Food, Gaming, Study & Travel Vlogs | AnimeLive' : `${label} – Top YouTube Vloggers | AnimeLive`, 'Watch the latest vlogs from top YouTubers: food vlogs, gaming and streaming, study vlogs, outdoor games and sports, daily-life, travel, tech and comedy, playing right here.');
  return (<>
    <section className="mhead"><div><span className="kick">Vlogs · Official creator channels</span><h1 className="gt">Top YouTube vloggers</h1>
      <p className="mut">The latest videos from the most-loved food, gaming, study, sports, travel and daily-life vloggers. Press play to watch right here.</p></div></section>
    <div className="seg dtabs ctabs" role="tablist" aria-label="Kinds of vlog">{VCATS.map(([k, l]) => <button key={k} role="tab" aria-selected={cat === k} className={cat === k ? 'on' : ''} onClick={() => setSp(k === 'top' ? {} : { c: k }, { replace: true })}>{l}</button>)}</div>
    <div className="vtool"><p className="mut">{blurb}</p>
      <div className="seg mini-seg" role="group" aria-label="Language"><button className={!hindi ? 'on' : ''} onClick={() => setHindi(false)}>All</button><button className={hindi ? 'on' : ''} onClick={() => setHindi(true)}>Indian creators</button></div></div>
    <div className="dbody" key={cat + hindi}>
      {list.length ? list.map(([k, ch], i) => (<div key={k}>
        <Feed k={k} ch={ch} data={feeds[k]} filter={noShorts} limit={4} onPlay={setV} plain href={vlogUrl(k)} cta="Open channel" />
        {i === 2 && <Ad slot="browse" />}
      </div>)) : <p className="mut">No Indian creators in this list yet. <button className="lnk" onClick={() => setHindi(false)}>Show all</button></p>}
    </div>
    <p className="note">{Object.keys(VLOGGERS).length} official creator channels. Videos belong to their creators and play with YouTube's own player, so creators keep their views. If a video does not play, use "Open on YouTube".</p>
    {v && <Player v={v} onClose={() => setV(null)} />}
  </>);
}

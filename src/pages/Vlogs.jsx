import { useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { seoFor } from '../seo-content';
import { VCATS, VLOGGERS, VSNAP, vloggersIn, vlogUrl } from '../vlogs';
import { Feed, useFeeds } from './WatchFree';
import Ad from '../Ad';
import Player from '../Player';
import { useTheme, useTitle } from '../ui';

const noShorts = x => !/#shorts?\b/i.test(x.t);

export default function Vlogs() {
  const [sp] = useSearchParams(), { cat: pc } = useParams();
  const cat = VCATS.some(([k]) => k === pc) ? pc : 'top', old = sp.get('c');
  const [hindi, setHindi] = useState(false), [v, setV] = useState(null);
  const [, label, blurb] = VCATS.find(([k]) => k === cat);
  const list = vloggersIn(cat).filter(([, x]) => !hindi || x.in);
  const feeds = useFeeds(list.map(([k]) => k), VSNAP);
  useTheme('#ff3d7f');
  const seo = seoFor(cat === 'top' ? '/vlogs' : '/vlogs/' + cat);
  useTitle(seo.t, seo.d);
  if (old && VCATS.some(([k]) => k === old)) return <Navigate to={old === 'top' ? '/vlogs' : '/vlogs/' + old} replace />;
  return (<>
    <section className="mhead"><div><span className="kick">Vlogs · Official creator channels</span><h1 className="gt">{cat === 'top' ? 'Top YouTubers in India' : `${label}: top YouTubers`}</h1>
      <p className="mut">The latest videos from the most-loved food, gaming, study, sports, travel and daily-life vloggers. Press play to watch right here.</p></div></section>
    <div className="seg dtabs ctabs" role="tablist" aria-label="Kinds of vlog">{VCATS.map(([k, l]) => <Link key={k} role="tab" aria-selected={cat === k} className={'seg1' + (cat === k ? ' on' : '')} to={k === 'top' ? '/vlogs' : '/vlogs/' + k} replace>{l}</Link>)}</div>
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

import { useEffect, useRef } from 'react';
import { ADSENSE_CLIENT, ADS } from './config';
import { useAdsOn } from './adgate';

// One Google ad slot. Shows nothing until ADSENSE_CLIENT and that slot's id are set in config.js.
// - Loads lazily: the ad is only requested when it is about to scroll into view (faster page, better ad viewability).
// - Space is reserved up front and collapses if Google has no ad to show.
// - Always labelled "Advertisement" (AdSense policy: ads must not be mistaken for site content).
// kind: 'banner' (responsive display), 'article' (in-article), 'feed' (in-feed, blends into a card grid)
// Banners only, and only after 30 active minutes (see adgate.js).
const FORMAT = {
  banner: { 'data-ad-format': 'auto', 'data-full-width-responsive': 'true' },
  article: { 'data-ad-format': 'fluid', 'data-ad-layout': 'in-article' },
  feed: { 'data-ad-format': 'fluid', 'data-ad-layout-key': ADS.feedLayoutKey }
};

export default function Ad({ slot, kind = 'banner', className = '' }) {
  const id = ADS[slot], box = useRef(), on = useAdsOn();
  kind = 'banner';
  const live = !!(on && ADSENSE_CLIENT && id);
  useEffect(() => {
    if (!live) return;
    let done = false;
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || done) return;
      done = true; o.disconnect();
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* ad blocker or already filled */ }
    }, { rootMargin: '400px' });
    o.observe(box.current);
    return () => o.disconnect();
  }, [live]);
  const cls = `adw ad-${kind} ${className}`;
  if (!live) return import.meta.env.DEV
    ? <aside className={cls + ' adph'} aria-hidden="true"><span className="adl">Advertisement</span><div>Banner “{slot}”: shows after 30 active minutes once its id is set in src/config.js</div></aside>
    : null;
  return (
    <aside className={cls} ref={box} aria-label="Advertisement">
      <span className="adl">Advertisement</span>
      <ins className="adsbygoogle" style={{ display: 'block' }} data-ad-client={ADSENSE_CLIENT} data-ad-slot={id} {...FORMAT[kind]} />
    </aside>
  );
}

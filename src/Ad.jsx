import { useEffect, useRef } from 'react';
import { ADSENSE_CLIENT, ADS, ADSTERRA, ADS_AFTER_MINUTES } from './config';
import { useLocation } from 'react-router-dom';
import { useAdsOn } from './adgate';
import { adPage } from './site';

// One Google ad slot. Shows nothing until ADSENSE_CLIENT and that slot's id are set in config.js.
// - Loads lazily: the ad is only requested when it is about to scroll into view (faster page, better ad viewability).
// - Space is reserved up front and collapses if Google has no ad to show.
// - Always labelled "Advertisement" (AdSense policy: ads must not be mistaken for site content).
// kind: 'banner' (responsive display), 'article' (in-article), 'feed' (in-feed, blends into a card grid)
// Banners only, and only after ADS_AFTER_MINUTES active minutes (config.js, adgate.js).
const FORMAT = {
  banner: { 'data-ad-format': 'auto', 'data-full-width-responsive': 'true' },
  article: { 'data-ad-format': 'fluid', 'data-ad-layout': 'in-article' },
  feed: { 'data-ad-format': 'fluid', 'data-ad-layout-key': ADS.feedLayoutKey }
};

// Second network: one Adsterra banner inside its own locked frame, so it can't redirect the page or open pop-ups by itself.
const isKey = k => /^[a-z0-9]{16,64}$/i.test(k || ''), isHost = h => /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(h || '');
function pickBanner(slot) {
  if (!isHost(ADSTERRA.host)) return null;
  const phone = innerWidth < 768;
  const opts = [/^detail/.test(slot) && [ADSTERRA.box, 300, 250], phone ? [ADSTERRA.mobile, 320, 50] : [ADSTERRA.wide, 728, 90], [ADSTERRA.box, 300, 250]].filter(o => o && isKey(o[0]));
  return opts[0] || null;
}
function Partner({ banner: [key, w, h], cls }) {
  const doc = `<!doctype html><style>body{margin:0;overflow:hidden}</style><script>atOptions={key:'${key}',format:'iframe',height:${h},width:${w},params:{}}</script><script src="https://${ADSTERRA.host}/${key}/invoke.js"></script>`;
  return (<aside className={cls} aria-label="Advertisement"><span className="adl">Advertisement</span>
    <iframe title="Advertisement" srcDoc={doc} width={w} height={h} loading="lazy" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" style={{ border: 0, display: 'block', margin: '0 auto', maxWidth: '100%' }} /></aside>);
}

export default function Ad({ slot, kind = 'banner', className = '' }) {
  const id = ADS[slot], box = useRef(), { pathname } = useLocation(), on = useAdsOn() && adPage(pathname.replace(/\/+$/, '') || '/');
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
  const partner = on && !id && slot !== 'homeFeed' ? pickBanner(slot) : null;
  if (partner) return <Partner banner={partner} cls={cls} />;
  if (!live) return import.meta.env.DEV && adPage(pathname)
    ? <aside className={cls + ' adph'} aria-hidden="true"><span className="adl">Advertisement</span><div>Banner “{slot}”: shows after {ADS_AFTER_MINUTES} active minutes once an ad id is set in src/config.js</div></aside>
    : null;
  return (
    <aside className={cls} ref={box} aria-label="Advertisement">
      <span className="adl">Advertisement</span>
      <ins className="adsbygoogle" style={{ display: 'block' }} data-ad-client={ADSENSE_CLIENT} data-ad-slot={id} {...FORMAT[kind]} />
    </aside>
  );
}

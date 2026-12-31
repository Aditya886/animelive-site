// Ads only for engaged visitors: banners appear after ADS_AFTER_MINUTES (config.js) of active time on AnimeLive.
// Active = the tab is visible and the visitor touched/scrolled/typed in the last 2 minutes, or music is playing.
// Time adds up across visits (saved on this device). Google's ad script is loaded only after that.
import { useEffect, useState } from 'react';
import { ADSENSE_CLIENT, ADS_AFTER_MINUTES } from './config';

export const NEED_SECONDS = ADS_AFTER_MINUTES * 60;
const K = 'al:active', STEP = 5;
let secs = 0, lastInput = Date.now(), loaded = false;
try { secs = +localStorage.getItem(K) || 0; } catch { /* storage off */ }
export const adsOn = () => secs >= NEED_SECONDS;
function loadScript() {
  if (loaded || !ADSENSE_CLIENT || typeof document === 'undefined') return; loaded = true;
  const s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous';
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  document.head.appendChild(s);
}
if (typeof window !== 'undefined') {
  for (const ev of ['pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel']) addEventListener(ev, () => { lastInput = Date.now(); }, { passive: true, capture: true });
  if (adsOn()) loadScript();
  setInterval(() => {
    if (adsOn()) return;
    const active = document.visibilityState === 'visible' && (Date.now() - lastInput < 120000 || window.__alMusicPlaying);
    if (!active) return;
    secs += STEP; try { localStorage.setItem(K, String(secs)); } catch { /* off */ }
    if (adsOn()) { loadScript(); dispatchEvent(new Event('ads-on')); }
  }, STEP * 1000);
}
export function useAdsOn() {
  const [on, set] = useState(adsOn);
  useEffect(() => { if (on) return; const u = () => set(true); addEventListener('ads-on', u); return () => removeEventListener('ads-on', u); }, [on]);
  return on;
}

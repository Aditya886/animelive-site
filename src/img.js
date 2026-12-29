// Faster images: with Cloudflare Image Transformations switched on (IMG_CDN in config.js), AniList and Kitsu pictures
// are served from animelive.cc/cdn-cgi/image/, shrunk to the size they are shown at and converted to WebP/AVIF
// (often 70–90% smaller). If a resized picture ever fails (e.g. the free monthly allowance is used up),
// the listener below loads the original picture instead, so nothing breaks.
import { IMG_CDN } from './config';
const OK = /^https:\/\/(s4\.anilist\.co|media\.kitsu\.(app|io))\//;
const CDN = '/cdn-cgi/image/';
export function px(url, w) {
  if (!IMG_CDN || !url || !OK.test(url)) return url;
  return `${CDN}width=${w},quality=78,format=auto,fit=scale-down/${url}`;
}
export const pxSet = (url, ws) => IMG_CDN && OK.test(url || '') ? ws.map(w => `${px(url, w)} ${w}w`).join(', ') : undefined;
export function original(src) {
  const i = (src || '').indexOf(CDN); if (i < 0) return null;
  const rest = src.slice(i + CDN.length), j = rest.indexOf('https://');
  return j < 0 ? null : rest.slice(j);
}
// One listener for the whole site: a resized picture that fails to load falls back to the original.
if (typeof window !== 'undefined') addEventListener('error', e => {
  const el = e.target; if (el?.tagName !== 'IMG' || el.dataset.fb) return;
  const o = original(el.currentSrc || el.src); if (!o) return;
  el.dataset.fb = '1'; el.removeAttribute('srcset'); el.src = o;
}, true);

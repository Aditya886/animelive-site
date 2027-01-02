import { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { toggle, useMyList } from './mylist';
import { Link } from 'react-router-dom';
import { gql, name } from './api';
import { useLogo } from './logo';
import { seoFor } from './seo-content';
import { px, pxSet } from './img';

export function useGql(query, vars, deps = []) {
  const [s, set] = useState({ loading: true });
  useEffect(() => {
    let ok = true; set({ loading: true });
    gql(query, vars).then(d => ok && set({ data: d }), e => ok && set({ error: e }));
    return () => { ok = false; };
  }, deps); // eslint-disable-line
  return s;
}
const ssrFallback = () => { const x = typeof window !== 'undefined' && window.__SSR; return x && x.html && x.path === location.pathname ? x.html : ''; };
const NoData = () => <p className="mut">Could not load data right now. Please refresh in a minute.</p>;
// Shown once per page, and without its heading when the page already has one.
function Fallback() {
  const ref = useRef(null), [again, setAgain] = useState(false), html = ssrFallback();
  useLayoutEffect(() => { const el = ref.current; if (!el) return;
    if ([...document.querySelectorAll('.ssrfb[data-on]')].some(x => x !== el)) { setAgain(true); return; }
    el.dataset.on = '1';
    el.querySelector('nav')?.remove();
    if ([...document.querySelectorAll('h1')].some(h => !el.contains(h))) el.querySelector('h1')?.remove(); }, []);
  return html && !again ? <div ref={ref} className="ssrfb" dangerouslySetInnerHTML={{ __html: html }} /> : <NoData />;
}
export const Msg = ({ s, children }) => s.loading ? <div className="skels"><i /><i /><i /><i /><i /><i /></div>
  : s.error ? <Fallback /> : children();
// Turns an anime's cover color into a vivid, readable accent and picks text color to sit on it.
export function palette(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return { c: '#ff4fa3', on: '#ffffff' };
  const n = parseInt(m[1], 16);
  let r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0, sat = 0, l = (mx + mn) / 2;
  if (d) { sat = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  sat = Math.max(sat, .55); l = Math.min(Math.max(l, .5), .64);
  const k = x => (x + h / 30) % 12, a = sat * Math.min(l, 1 - l), f = x => l - a * Math.max(-1, Math.min(k(x) - 3, Math.min(9 - k(x), 1)));
  const [R, G, B] = [f(0), f(8), f(4)].map(x => Math.round(x * 255));
  const lin = x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); };
  const L = .2126 * lin(R) + .7152 * lin(G) + .0722 * lin(B);
  const hx = x => x.toString(16).padStart(2, '0');
  return { c: '#' + hx(R) + hx(G) + hx(B), on: 1.05 / (L + .05) < 3.6 ? '#10102a' : '#ffffff' };
}
export const useTheme = c => useEffect(() => {
  const p = palette(c), s = document.documentElement.style;
  s.setProperty('--c', p.c); s.setProperty('--on', p.on);
}, [c]);
// Keeps title, description, canonical and social tags in step with the page (the server sets them first).
// Main sections use the shared SEO text (src/seo-content.js) so the title Google sees never differs from the server's.
export const useTitle = (t0, d0) => useEffect(() => {
  const path = location.pathname.replace(/\/+$/, '') || '/', s = seoFor(path), t = s ? s.t : t0, d = s ? s.d : d0;
  document.title = t;
  const set = (sel, v) => document.querySelector(sel)?.setAttribute(sel.startsWith('link') ? 'href' : 'content', v);
  const url = 'https://animelive.cc' + path;
  if (s?.k?.length) set('meta[name=keywords]', s.k.join(', '));
  set('meta[name=robots]', s?.noindex || path === '/search' ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1');
  if (d) { set('meta[name=description]', d); set('meta[property="og:description"]', d); set('meta[name="twitter:description"]', d); }
  set('meta[property="og:title"]', t); set('meta[name="twitter:title"]', t); set('meta[property="og:url"]', url); set('link[rel=canonical]', url);
}, [t0, d0, location.pathname]);

export function Tilt({ as: T = 'div', className = '', children, ...p }) {
  const r = useRef();
  const mv = e => { const b = r.current.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5, s = r.current.style; s.setProperty('--rx', -y * 16 + 'deg'); s.setProperty('--ry', x * 16 + 'deg'); s.setProperty('--gx', (x + .5) * 100 + '%'); s.setProperty('--gy', (y + .5) * 100 + '%'); };
  const lv = () => { r.current.style.setProperty('--rx', '0deg'); r.current.style.setProperty('--ry', '0deg'); };
  return <T ref={r} className={className + ' tilt'} onMouseMove={mv} onMouseLeave={lv} {...p}>{children}</T>;
}
export function Rv({ as: T = 'div', className = '', children, ...p }) {
  const r = useRef(), [on, set] = useState(false);
  useEffect(() => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); o.disconnect(); } }, { threshold: .1 }); o.observe(r.current); return () => o.disconnect(); }, []);
  return <T ref={r} className={`rv ${on ? 'in' : ''} ${className}`} {...p}>{children}</T>;
}
// Plain poster image (used by the hero and the detail page).
export const Poster = ({ src, alt = '', className = '' }) => <div className={'poster-img ' + className}><img loading="lazy" src={src} alt={alt} /></div>;
// Heart button: saves to My List. Works inside links (stops the click from opening the page).
export function Fav({ item, big }) {
  const l = useMyList(), on = l.some(x => x.key === item.key);
  const click = e => { e.preventDefault(); e.stopPropagation(); toggle(item); };
  return big ? <button className={'btn fav' + (on ? ' on' : '')} onClick={click} aria-pressed={on}>{on ? '♥ In My List' : '♡ Add to My List'}</button>
    : <button className={'favb' + (on ? ' on' : '')} onClick={click} aria-pressed={on} aria-label={on ? 'Remove from My List' : 'Add to My List'} title={on ? 'In My List' : 'Add to My List'}>{on ? '♥' : '♡'}</button>;
}
export const Card = ({ m, tag, to }) => (
  <Link className="card" to={to || `/anime/${m.id}`} style={m.coverImage.color ? { '--cc': m.coverImage.color } : undefined}>
    {tag && <span className="ribbon">{tag}</span>}
    <Fav item={{ key: (to && to.startsWith('/manga') ? 'manga:' : 'anime:') + (m.kitsu ? 'k' : '') + m.id, k: to && to.startsWith('/manga') ? 'manga' : 'anime', t: name(m), img: m.coverImage.large, to: to || `/anime/${m.id}`, aid: !m.kitsu && !(to && to.startsWith('/manga')) ? m.id : undefined }} />
    <img loading="lazy" decoding="async" src={px(m.coverImage.large, 320)} srcSet={pxSet(m.coverImage.large, [220, 320, 460])} sizes="(max-width: 600px) 45vw, 220px" width="230" height="325" alt="" />
    <div className="cm"><b>{name(m)}</b><small>{m.averageScore ? `★ ${(m.averageScore / 10).toFixed(1)}` : '\u00a0'}</small></div>
  </Link>
);
export function Count({ t }) {
  const [n, set] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => set(Date.now()), 1000); return () => clearInterval(i); }, []);
  let d = Math.max(0, t - n) / 1000;
  return <div className="count">{[['d', 86400], ['h', 3600], ['m', 60], ['s', 1]].map(([u, s]) => { const v = Math.floor(d / s); d -= v * s; return <span key={u}><b>{String(v).padStart(2, '0')}</b>{u}</span>; })}</div>;
}
export const Ring = ({ v }) => (
  <svg className="ring" viewBox="0 0 44 44" role="img" aria-label={`Score ${(v / 10).toFixed(1)} out of 10`}>
    <circle cx="22" cy="22" r="19" /><circle className="fg" cx="22" cy="22" r="19" style={{ '--v': v / 100 }} />
    <text x="22" y="26.5" textAnchor="middle">{(v / 10).toFixed(1)}</text>
  </svg>
);

const cc = m => m.coverImage.color ? { '--cc': m.coverImage.color } : undefined;
export const Ranked = ({ m, i }) => (
  <Link className="rk" to={`/anime/${m.id}`} style={cc(m)}><span className="no">{i + 1}</span><Tilt className="rkp"><img loading="lazy" decoding="async" src={px(m.coverImage.large, 260)} width="230" height="325" alt={name(m)} /></Tilt></Link>
);
export const Wide = ({ m }) => (
  <Tilt as={Link} className="wide" to={`/anime/${m.id}`} style={cc(m)}>
    <img loading="lazy" decoding="async" src={px(m.bannerImage || m.coverImage.large, 640)} alt="" />
    <div><b>{name(m)}</b><small>{(m.genres || []).slice(0, 3).join(', ')}{m.averageScore ? ` · ★ ${(m.averageScore / 10).toFixed(1)}` : ''}</small></div>
  </Tilt>
);

// Scrambles letters into the final title once, like a system booting up.
export function useScramble(text) {
  const [out, set] = useState(text);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { set(text); return; }
    const pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+<>', total = 24;
    let f = 0;
    const id = setInterval(() => {
      f++; const k = Math.floor(text.length * f / total);
      set(f >= total ? text : text.split('').map((c, i) => c === ' ' || i < k ? c : pool[Math.random() * pool.length | 0]).join(''));
      if (f >= total) clearInterval(id);
    }, 38);
    return () => clearInterval(id);
  }, [text]);
  return out;
}

// Official title logo when one is found, otherwise `fallback` (the styled text title).
export function Logo({ m, fallback, className = '', as: H = 'h1' }) {
  const url = useLogo(m), [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [url]);
  if (url === undefined) return <div className={'logo-wait ' + className} aria-hidden="true" />;
  if (!url || bad) return fallback;
  return <H className={'tlogo ' + className}><img src={url} alt={name(m)} onError={() => setBad(true)} /></H>;
}

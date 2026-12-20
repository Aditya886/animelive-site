import { useEffect, useState } from 'react';
import { TMDB_KEY } from './config';
import { ls } from './api';

// Finds the official title logo (transparent PNG) for an AniList entry through TMDB.
// Result is cached in localStorage for 30 days, including "no logo found", so each title costs 2 requests once.
const API = 'https://api.themoviedb.org/3', IMG = 'https://image.tmdb.org/t/p/w500', DAY = 864e5;
const mem = new Map();

const clean = s => (s || '')
  .replace(/\b(the )?(final|first|second|third|\d+(st|nd|rd|th)) (season|cour)\b/gi, '')
  .replace(/\b(season|part|cour)\s*\d+\b/gi, '').replace(/\s+\d+$/, '').replace(/[:\-–].*$/, '').replace(/\s+/g, ' ').trim();
const get = async p => { const r = await fetch(`${API}${p}${p.includes('?') ? '&' : '?'}api_key=${TMDB_KEY}`); if (!r.ok) throw new Error(r.status); return r.json(); };

async function find(m) {
  const type = m.format === 'MOVIE' ? 'movie' : 'tv';
  const names = [...new Set([m.title.english, m.title.romaji, clean(m.title.english), clean(m.title.romaji)].filter(Boolean))].slice(0, 4);
  for (const q of names) {
    const j = await get(`/search/${type}?query=${encodeURIComponent(q)}&include_adult=false`);
    const hit = (j.results || []).find(x => (x.genre_ids || []).includes(16) && (type === 'movie' || !x.origin_country || x.origin_country.includes('JP')));
    if (!hit) continue;
    const im = await get(`/${type}/${hit.id}/images?include_image_language=en,ja,null`);
    const pri = l => l.iso_639_1 === 'en' ? 0 : !l.iso_639_1 ? 1 : 2;
    const best = (im.logos || []).filter(l => l.file_path && !l.file_path.endsWith('.svg')).sort((a, b) => pri(a) - pri(b) || b.vote_average - a.vote_average || b.width - a.width)[0];
    if (best) return IMG + best.file_path;
  }
  return '';
}

// undefined = still looking, '' = none found (use the styled text title), string = logo url
export function useLogo(m) {
  const [url, set] = useState(() => TMDB_KEY ? mem.get(m.id) : '');
  useEffect(() => {
    if (!TMDB_KEY) { set(''); return; }
    if (mem.has(m.id)) { set(mem.get(m.id)); return; }
    let ok = true; set(undefined);
    const k = 'logo1:' + m.id;
    try { const c = JSON.parse(ls(k)); if (c && Date.now() - c.t < 30 * DAY) { mem.set(m.id, c.u); set(c.u); return; } } catch {}
    const timer = setTimeout(() => ok && set(s => s === undefined ? '' : s), 2500);
    find(m).then(u => { mem.set(m.id, u); ls(k, JSON.stringify({ t: Date.now(), u })); ok && set(u); }, () => ok && set(''));
    return () => { ok = false; clearTimeout(timer); };
  }, [m.id]); // eslint-disable-line
  return url;
}

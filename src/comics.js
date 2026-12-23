// Pepper&Carrot by David Revoy: a free fantasy webcomic under Creative Commons Attribution 4.0
// (commercial use allowed with credit). https://www.peppercarrot.com
// Episode list sources, tried in order: 1) our own /api/peppercarrot proxy  2) peppercarrot.com directly
// 3) the snapshot bundled with the site. Page images load straight from peppercarrot.com.
import { SNAPSHOT } from './comics-snapshot';

export const PC = 'https://www.peppercarrot.com';
export const LANGS = [['en', 'English'], ['hi', 'हिन्दी Hindi'], ['ja', '日本語 Japanese'], ['fr', 'Français'], ['es', 'Español'], ['de', 'Deutsch'], ['pt', 'Português'], ['cn', '中文']];

const SMALL = new Set(['a', 'an', 'the', 'of', 'and', 'to', 'in', 'on', 'for']);
const pretty = n => n.replace(/^ep\d+_/, '').replace(/-s-/g, "'s ").replace(/-s$/, "'s").split('-').join(' ').split(' ')
  .map((w, i) => i && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
const norm = (name, pages, langs) => ({ name, n: +name.slice(2, 4), title: pretty(name), pages, langs });

async function tryJson(u) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 7000);
  try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); }
}

export async function episodes() {
  try { const c = JSON.parse(sessionStorage.getItem('pc:eps')); if (c && Date.now() - c.t < 36e5) return c.d; } catch { /* none */ }
  let list = null, src = 'live';
  for (const u of ['/api/peppercarrot', PC + '/0_sources/episodes.json']) {
    try { const j = await tryJson(u); if (Array.isArray(j) && j.length) { list = j.map(e => norm(e.name, e.total_pages, e.translated_languages || [])); break; } } catch { /* next */ }
  }
  if (!list) { src = 'snapshot'; list = SNAPSHOT.map(([n, p, hi]) => norm(n, p, hi ? ['en', 'hi', 'ja', 'fr', 'es', 'de', 'pt', 'cn'] : ['en', 'ja', 'fr', 'es', 'de', 'pt', 'cn'])); }
  const d = { list, src };
  try { sessionStorage.setItem('pc:eps', JSON.stringify({ t: Date.now(), d })); } catch { /* full */ }
  return d;
}

const pad = x => String(x).padStart(2, '0');
// page 0 = episode cover. res: 'low-res' (1200px) or 'hi-res' (2500px).
export const pageUrl = (e, p, lang, res = 'low-res') => `${PC}/0_sources/${e.name}/${res}/${lang}_Pepper-and-Carrot_by-David-Revoy_E${pad(e.n)}${p ? 'P' + pad(p) : ''}.jpg`;
export const coverUrl = e => `${PC}/0_sources/${e.name}/low-res/gfx-only/gfx_Pepper-and-Carrot_by-David-Revoy_E${pad(e.n)}.jpg`;
export const pickLang = (e, lang) => e.langs.includes(lang) ? lang : 'en';

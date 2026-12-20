const API = 'https://graphql.anilist.co';
export const MF = 'id title{romaji english}coverImage{large color}averageScore';
export const name = m => m.title.english || m.title.romaji;
export const plain = h => new DOMParser().parseFromString((h || '').replace(/<br\s*\/?>/gi, '\n'), 'text/html').body.textContent;
export const ls = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

export async function gql(query, variables = {}) {
  const key = 'c:' + query + JSON.stringify(variables);
  try { const c = JSON.parse(sessionStorage.getItem(key)); if (c && Date.now() - c.t < 6e5) return c.d; } catch {}
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query, variables }) });
  if (!r.ok) throw new Error('AniList error ' + r.status);
  const j = await r.json();
  if (j.errors) throw new Error(j.errors[0].message);
  try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: j.data })); } catch {}
  return j.data;
}

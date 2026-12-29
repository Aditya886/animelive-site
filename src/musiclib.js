// Small music helpers used by the always-available player: titles, thumbnails, liked songs and playlists.
// Saved in this browser only (no account needed).
export const cleanTitle = t => (t || '').replace(/\s*[|│]\s*(official|full|lyrical|video|audio|8k|4k|hd)\b.*$/i, '').replace(/\s{2,}/g, ' ').trim() || t;
export const thumb = id => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
export const thumbHQ = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

// ---------- personal playlists (this browser only) ----------
const PK = 'al:playlists';
const readPl = () => { try { const v = JSON.parse(localStorage.getItem(PK)); return Array.isArray(v) ? v : []; } catch { return []; } };
const writePl = l => { try { localStorage.setItem(PK, JSON.stringify(l.slice(0, 100))); } catch { /* storage off */ } dispatchEvent(new Event('playlists')); };
const uid = () => Math.random().toString(36).slice(2, 9);
export const playlists = readPl;
export function createPlaylist(name, items = []) { const p = { id: uid(), name: (name || 'My playlist').slice(0, 60), items: items.slice(0, 500), at: Date.now() }; writePl([p, ...readPl()]); return p; }
export const renamePlaylist = (id, name) => writePl(readPl().map(p => p.id === id ? { ...p, name: name.slice(0, 60) || p.name } : p));
export const deletePlaylist = id => writePl(readPl().filter(p => p.id !== id));
export function addToPlaylist(id, song) { writePl(readPl().map(p => p.id === id && !p.items.some(s => s.id === song.id) ? { ...p, items: [...p.items, { id: song.id, t: song.t, ch: song.ch }] } : p)); }
export const removeFromPlaylist = (id, sid) => writePl(readPl().map(p => p.id === id ? { ...p, items: p.items.filter(s => s.id !== sid) } : p));
export function moveInPlaylist(id, from, to) {
  writePl(readPl().map(p => { if (p.id !== id || to < 0 || to >= p.items.length) return p; const it = [...p.items]; const [x] = it.splice(from, 1); it.splice(to, 0, x); return { ...p, items: it }; }));
}
// Liked songs: a built-in playlist.
const LK = 'al:liked';
export const liked = () => { try { const v = JSON.parse(localStorage.getItem(LK)); return Array.isArray(v) ? v : []; } catch { return []; } };
export function toggleLike(song) { const l = liked(), i = l.findIndex(s => s.id === song.id); if (i >= 0) l.splice(i, 1); else l.unshift({ id: song.id, t: song.t, ch: song.ch }); try { localStorage.setItem(LK, JSON.stringify(l.slice(0, 1000))); } catch { /* off */ } dispatchEvent(new Event('playlists')); return i < 0; }
// Share link: /music/shared?n=Name&s=id1.id2.id3 (video ids only, so the link stays short)
export const shareLink = p => `${location.origin}/music/shared?n=${encodeURIComponent(p.name)}&s=${p.items.slice(0, 150).map(s => s.id).join('.')}`;

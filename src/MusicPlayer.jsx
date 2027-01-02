import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { cleanTitle, liked, playlists, addToPlaylist, createPlaylist, thumb, toggleLike } from './musiclib';

// Site-wide music player. It stays docked at the bottom while you browse, and plays your queue one song after another.
// YouTube rules we follow: the video stays visible (at least 200px tall) and is never hidden while playing,
// and YouTube's own ads are left alone. Minimising the player pauses it.
const Ctx = createContext(null);
export const useMusic = () => useContext(Ctx);
const QK = 'al:queue';
const loadQ = () => { try { const v = JSON.parse(localStorage.getItem(QK)); if (v && Array.isArray(v.q)) return v; } catch { /* none */ } return { q: [], i: 0 }; };
const fmt = s => !isFinite(s) || s < 0 ? '0:00' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function MusicProvider({ children }) {
  const saved = useRef(loadQ());
  const [q, setQ] = useState(saved.current.q), [i, setI] = useState(saved.current.i || 0);
  const [on, setOn] = useState(false), [playing, setPlaying] = useState(false), [shuffle, setShuffle] = useState(false), [repeat, setRepeat] = useState('all');
  const [t, setT] = useState(0), [dur, setDur] = useState(0), [showQ, setShowQ] = useState(false), [mini, setMini] = useState(false), [, bump] = useState(0);
  const frame = useRef(), ready = useRef(false), pending = useRef(null), cur = q[i];
  useEffect(() => { try { localStorage.setItem(QK, JSON.stringify({ q: q.slice(0, 300), i })); } catch { /* off */ } }, [q, i]);
  useEffect(() => { const u = () => bump(x => x + 1); addEventListener('playlists', u); return () => removeEventListener('playlists', u); }, []);
  useEffect(() => { window.__alMusicPlaying = playing; }, [playing]);

  const cmd = useCallback((func, args = []) => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*'), []);
  const loadSong = useCallback(id => { setT(0); setDur(0); if (ready.current) cmd('loadVideoById', [id]); else pending.current = id; }, [cmd]);
  const pickNext = useCallback((dir = 1) => {
    if (!q.length) return null;
    if (shuffle && q.length > 1 && dir > 0) { let n; do n = Math.floor(Math.random() * q.length); while (n === i); return n; }
    const n = i + dir; if (n >= q.length) return repeat === 'all' ? 0 : null; if (n < 0) return repeat === 'all' ? q.length - 1 : 0; return n;
  }, [q, i, shuffle, repeat]);
  const go = useCallback(dir => { const n = pickNext(dir); if (n == null) { setPlaying(false); return; } setI(n); loadSong(q[n].id); }, [pickNext, loadSong, q]);
  const ended = useRef(); ended.current = () => { if (repeat === 'one') { cmd('seekTo', [0, true]); cmd('playVideo'); } else go(1); };
  const errored = useRef(); errored.current = () => go(1); // song not allowed in embeds: skip it

  // Listen to the YouTube player: time, length, playing state, end of song, errors.
  useEffect(() => {
    if (!on) return;
    const msg = e => {
      if (e.source !== frame.current?.contentWindow) return;
      let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
      if (d.event === 'onReady' || d.event === 'initialDelivery') ready.current = true;
      if (d.event === 'onError') errored.current();
      const inf = d.info; if (!inf || typeof inf !== 'object') return;
      ready.current = true;
      // a song picked while the player was still starting: switch to it now
      if (pending.current) { const p = pending.current; pending.current = null; if (inf.videoData?.video_id !== p) cmd('loadVideoById', [p]); }
      if (typeof inf.currentTime === 'number') setT(inf.currentTime);
      if (typeof inf.duration === 'number' && inf.duration > 0) setDur(inf.duration);
      if (typeof inf.playerState === 'number') { if (inf.playerState === 1) setPlaying(true); if (inf.playerState === 2) setPlaying(false); if (inf.playerState === 0) ended.current(); }
    };
    addEventListener('message', msg);
    const hello = () => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'alm', channel: 'widget' }), '*');
    const ping = setInterval(hello, 1000); hello();
    return () => { removeEventListener('message', msg); clearInterval(ping); };
  }, [on, cmd]);

  // Phones pause YouTube when you leave the page. If a song was playing, carry on from the same place when you come back.
  useEffect(() => { if (!on) return; let was = false; const vis = () => { if (document.hidden) was = window.__alMusicPlaying; else if (was && !mini && matchMedia('(pointer:coarse)').matches) { was = false; setTimeout(() => cmd('playVideo'), 250); } };
    document.addEventListener('visibilitychange', vis); return () => document.removeEventListener('visibilitychange', vis); }, [on, mini, cmd]);

  const api = {
    q, i, cur, on, playing, shuffle, repeat, t, dur, showQ, mini,
    playList(list, start = 0) { if (!list.length) return; const l = list.map(s => ({ id: s.id, t: s.t, ch: s.ch })); setQ(l); setI(start); setMini(false); if (on) { loadSong(l[start].id); if (mini) cmd('playVideo'); } else { ready.current = false; pending.current = null; setOn(true); } setPlaying(true); },
    play(song, list) { const l = list?.length ? list : [song]; const k = Math.max(0, l.findIndex(s => s.id === song.id)); api.playList(l, k); },
    addNext(song) { if (!on) return api.playList([song]); setQ(x => { const c = [...x]; c.splice(i + 1, 0, { id: song.id, t: song.t, ch: song.ch }); return c; }); },
    addQueue(song) { if (!on) return api.playList([song]); setQ(x => x.some(s => s.id === song.id) ? x : [...x, { id: song.id, t: song.t, ch: song.ch }]); },
    jump(n) { setI(n); loadSong(q[n].id); setPlaying(true); },
    removeAt(n) { if (n === i) return; setQ(x => x.filter((_, k) => k !== n)); if (n < i) setI(v => v - 1); },
    toggle() { if (mini) { setMini(false); cmd('playVideo'); return; } cmd(playing ? 'pauseVideo' : 'playVideo'); setPlaying(!playing); },
    next: () => go(1), prev: () => { if (t > 4) cmd('seekTo', [0, true]); else go(-1); },
    seek(s) { cmd('seekTo', [s, true]); setT(s); },
    setShuffle, cycleRepeat: () => setRepeat(r => r === 'all' ? 'one' : r === 'one' ? 'off' : 'all'),
    pause() { cmd('pauseVideo'); setPlaying(false); },
    setShowQ, minimise() { cmd('pauseVideo'); setPlaying(false); setMini(true); },
    close() { cmd('pauseVideo'); setOn(false); setPlaying(false); setMini(false); setShowQ(false); ready.current = false; },
  };
  const o = encodeURIComponent(location.origin);
  return (<Ctx.Provider value={api}>
    {children}
    {on && cur && createPortal(<Dock api={api} frame={frame} src={`https://www.youtube-nocookie.com/embed/${cur.id}?autoplay=1&enablejsapi=1&playsinline=1&rel=0&origin=${o}`} />, document.body)}
  </Ctx.Provider>);
}

function AddMenu({ song, onClose }) {
  const [name, setName] = useState(''), pls = playlists();
  return (<div className="mmenu" role="dialog" aria-label="Add to playlist" onClick={e => e.stopPropagation()}>
    <b>Add to playlist</b>
    {pls.map(p => <button key={p.id} onClick={() => { addToPlaylist(p.id, song); onClose('Added to ' + p.name); }}>{p.name} <small>{p.items.length}</small></button>)}
    <form onSubmit={e => { e.preventDefault(); const p = createPlaylist(name.trim() || 'My playlist', [song]); onClose('Created ' + p.name); }}>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="New playlist name" maxLength={60} aria-label="New playlist name" /><button className="mbtn sm">Create</button>
    </form>
  </div>);
}
export function SongActions({ song, compact }) {
  const m = useMusic(), [menu, setMenu] = useState(false), [toast, setToast] = useState(''), box = useRef();
  const isLiked = liked().some(s => s.id === song.id);
  useEffect(() => { if (!menu) return; const off = e => { if (!box.current?.contains(e.target)) setMenu(false); }; document.addEventListener('pointerdown', off); return () => document.removeEventListener('pointerdown', off); }, [menu]);
  useEffect(() => { if (!toast) return; const x = setTimeout(() => setToast(''), 1800); return () => clearTimeout(x); }, [toast]);
  return (<span className="sact" ref={box}>
    <button className={'ib' + (isLiked ? ' on' : '')} title={isLiked ? 'Remove from Liked songs' : 'Like'} aria-label={isLiked ? 'Unlike' : 'Like'} onClick={e => { e.stopPropagation(); setToast(toggleLike(song) ? 'Added to Liked songs' : 'Removed from Liked songs'); }}>{isLiked ? '♥' : '♡'}</button>
    {!compact && <button className="ib" title="Play next" aria-label="Play next" onClick={e => { e.stopPropagation(); m.addNext(song); setToast('Plays next'); }}>⤵</button>}
    <button className="ib" title="Add to playlist" aria-label="Add to playlist" aria-expanded={menu} onClick={e => { e.stopPropagation(); setMenu(v => !v); }}>＋</button>
    {menu && <AddMenu song={song} onClose={msg => { setMenu(false); setToast(msg); }} />}
    {toast && <span className="mtoast" role="status">{toast}</span>}
  </span>);
}

function Dock({ api: m, frame, src }) {
  const [srcFixed] = useState(src); // the iframe loads once; later songs change through the player API (keeps autoplay working)
  const pct = m.dur ? Math.min(100, (m.t / m.dur) * 100) : 0;
  useEffect(() => { document.body.classList.add('has-dock'); return () => document.body.classList.remove('has-dock'); }, []);
  return (<div className={'mdock' + (m.mini ? ' mini' : '')} role="region" aria-label="Music player">
    <div className="mvid" hidden={m.mini}>
      <iframe ref={frame} title={m.cur.t} src={srcFixed} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      <button className="mvx" onClick={m.minimise} title="Minimise (pauses)" aria-label="Minimise player">▾</button>
    </div>
    {m.showQ && !m.mini && <div className="mq" role="dialog" aria-label="Queue">
      <div className="mqh"><b>Up next</b><span><SongActions song={m.cur} compact /><button className={'ib' + (m.shuffle ? ' on' : '')} onClick={() => m.setShuffle(!m.shuffle)} title="Shuffle" aria-pressed={m.shuffle}>⤮</button><button className={'ib' + (m.repeat !== 'off' ? ' on' : '')} onClick={m.cycleRepeat} title={'Repeat: ' + m.repeat}>{m.repeat === 'one' ? '🔂' : '🔁'}</button><button className="ib" onClick={() => m.setShowQ(false)} aria-label="Close queue">✕</button></span></div>
      <ol>{m.q.map((s, k) => <li key={s.id + k} className={k === m.i ? 'on' : ''}>
        <button className="mqs" onClick={() => m.jump(k)}><img src={thumb(s.id)} alt="" width="64" height="36" loading="lazy" /><span><b>{cleanTitle(s.t)}</b><small>{s.ch}</small></span></button>
        {k !== m.i && <button className="ib" onClick={() => m.removeAt(k)} aria-label="Remove from queue">✕</button>}
      </li>)}</ol>
    </div>}
    <div className="mbar">
      <div className="mprog"><input type="range" min="0" max={Math.max(1, Math.floor(m.dur))} value={Math.floor(m.t)} onChange={e => m.seek(+e.target.value)} aria-label="Seek" style={{ '--p': pct + '%' }} /><span>{fmt(m.t)}</span><span>{fmt(m.dur)}</span></div>
      <div className="mnow"><img src={thumb(m.cur.id)} alt="" width="56" height="56" /><span><b>{cleanTitle(m.cur.t)}</b><small>{m.cur.ch}</small></span><SongActions song={m.cur} compact /></div>
      <div className="mctl">
        <button className={'ib ibs' + (m.shuffle ? ' on' : '')} onClick={() => m.setShuffle(!m.shuffle)} title="Shuffle" aria-pressed={m.shuffle}>⤮</button>
        <button className="ib" onClick={m.prev} title="Previous" aria-label="Previous">⏮</button>
        <button className="mplay" onClick={m.toggle} aria-label={m.playing ? 'Pause' : 'Play'}>{m.playing ? '❚❚' : '▶'}</button>
        <button className="ib" onClick={m.next} title="Next" aria-label="Next">⏭</button>
        <button className={'ib ibs' + (m.repeat !== 'off' ? ' on' : '')} onClick={m.cycleRepeat} title={'Repeat: ' + m.repeat} aria-label={'Repeat ' + m.repeat}>{m.repeat === 'one' ? '🔂' : '🔁'}</button>
      </div>
      <div className="mside">
        <button className={'ib' + (m.showQ ? ' on' : '')} onClick={() => m.setShowQ(!m.showQ)} title="Queue" aria-label="Queue">☰ <small>{m.q.length}</small></button>
        <Link className="ib" to="/music" title="Music">♫</Link>
        <button className="ib" onClick={m.close} title="Close player" aria-label="Close player">✕</button>
      </div>
      <p className="mbg">Screen off? <a href={`https://music.youtube.com/watch?v=${m.cur.id}`} target="_blank" rel="noopener noreferrer" onClick={m.pause}>Open in YouTube Music</a> <span>(needs Premium)</span></p>
      <p className="mprem">Short ads before some songs come from YouTube and pay the artists. <a href="https://www.youtube.com/premium" target="_blank" rel="noopener noreferrer">YouTube Premium</a> removes them in YouTube’s own apps.</p>
    </div>
  </div>);
}

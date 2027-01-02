import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { nice } from './watchfree';

// Player: opens on top of the whole screen, wherever you are on the page (rendered straight into <body>).
// v = { id, t } for one video, or { list, t, v? } for a full series playlist with next/previous episodes.

// Ambient light, like the "Ambient light for YouTube" extension: the glow behind the player follows the video
// scene by scene. A website can't read pixels inside YouTube's player, so we use YouTube's own preview frames
// (the pictures shown when you hover the progress bar) for the moment that is playing. If a video has none,
// the glow uses its picture instead.
const AK = 'al:ambient', ambOn = () => { try { return localStorage.getItem(AK) !== 'off'; } catch { return true; } };
const SB = new Map();
const boards = id => {
  if (!SB.has(id)) SB.set(id, fetch('/api/ytsb?v=' + id).then(r => r.ok && (r.headers.get('content-type') || '').includes('json') ? r.json() : null).then(d => d && d.count ? d : null).catch(() => null));
  return SB.get(id);
};
function frameOf(sb, t) {
  const idx = Math.max(0, Math.min(sb.count - 1, Math.floor((t * 1000) / sb.interval))), per = sb.cols * sb.rows;
  const sheet = Math.floor(idx / per), k = idx % per, name = sb.name.replace('$M', sheet);
  return { idx, src: `${sb.url.replace('$N', name)}&sigh=${encodeURIComponent(sb.sigh)}`, col: k % sb.cols, row: Math.floor(k / sb.cols), cols: sb.cols, ratio: sb.h / sb.w };
}

function Ambient({ pic, sb, t }) {
  const [layers, setLayers] = useState([]), n = useRef(0);
  const f = sb && t != null ? frameOf(sb, t) : null, fk = f ? `${f.src}#${f.idx}` : pic ? 'pic:' + pic : 'none';
  useEffect(() => {
    const layer = f ? { k: ++n.current, ...f } : { k: ++n.current, pic };
    setLayers(ls => [...ls.slice(-1), layer]);
    if (f) { const nx = frameOf(sb, t + (sb.cols * sb.rows * sb.interval) / 1000); if (nx.src !== f.src) new Image().src = nx.src; } // preload next sheet
  }, [fk]); // eslint-disable-line
  const draw = () => layers.map(l => l.src
    ? <span key={l.k} className="ambl"><img alt="" src={l.src} style={{ width: `${l.cols * 100}%`, marginLeft: `${-l.col * 100}%`, marginTop: `${-l.row * l.ratio * 100}%` }} /></span>
    : l.pic ? <span key={l.k} className="ambl"><img alt="" src={`https://i.ytimg.com/vi/${l.pic}/mqdefault.jpg`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></span>
      : <span key={l.k} className="ambl ambc" />);
  // Two copies of the picture: "far" spreads wide and soft; "near" continues the video just past its edges.
  return (<div className={'ambw' + (f ? ' live' : '')} aria-hidden="true">
    <div className="ambi far">{draw()}</div>
    <div className="ambi near">{draw()}</div>
  </div>);
}

export default function Player({ v, onClose }) {
  const [amb, setAmb] = useState(ambOn), [vid, setVid] = useState(v.id || v.v || null), [t, setT] = useState(null), [sb, setSb] = useState(null);
  const frame = useRef();
  const toggle = () => setAmb(a => { try { localStorage.setItem(AK, a ? 'off' : 'on'); } catch { /* private mode */ } return !a; });
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose(), o = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; addEventListener('keydown', k);
    return () => { document.body.style.overflow = o; removeEventListener('keydown', k); };
  }, []); // eslint-disable-line
  // Listen to YouTube's player for the playing time and which video it is (changes inside playlists).
  useEffect(() => {
    if (!amb) return;
    const on = e => {
      if (!/youtube(-nocookie)?\.com$/.test(new URL(e.origin).hostname) || e.source !== frame.current?.contentWindow) return;
      let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
      const i = d && d.info; if (!i) return;
      if (typeof i.currentTime === 'number') setT(i.currentTime);
      if (i.videoData?.video_id) setVid(i.videoData.video_id);
    };
    addEventListener('message', on);
    const hello = () => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'al', channel: 'widget' }), '*');
    const ping = setInterval(hello, 1000); hello();
    return () => { removeEventListener('message', on); clearInterval(ping); };
  }, [amb]);
  useEffect(() => { setSb(null); if (amb && vid) { let ok = true; boards(vid).then(d => ok && setSb(d)); return () => { ok = false; }; } }, [vid, amb]);
  const o = encodeURIComponent(location.origin);
  const src = v.list ? `https://www.youtube-nocookie.com/embed/videoseries?list=${v.list}&autoplay=1&rel=0&enablejsapi=1&origin=${o}` : `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&enablejsapi=1&origin=${o}`;
  const yt = v.list ? `https://www.youtube.com/playlist?list=${v.list}` : `https://www.youtube.com/watch?v=${v.id}`;
  return createPortal(<div className={'ytp' + (amb ? ' amb' : '')} role="dialog" aria-modal="true" aria-label={nice(v.t)} onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="ytbox">
      <div className={'ytamb' + (amb ? ' on' : '')}>
        {amb && <Ambient pic={vid} sb={sb} t={t ?? (sb ? 0 : null)} />}
        <div className="ytframe"><iframe ref={frame} title={nice(v.t)} src={src} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /></div>
      </div>
      <div className="ytbar"><span><b>{nice(v.t)}</b>{v.list && <small className="mut">Full series: tap the playlist button in the player to pick an episode</small>}</span>
        <span><button className={'btn amt' + (amb ? ' on' : '')} onClick={toggle} aria-pressed={amb} title="Ambient light">✦ Ambient {amb ? 'on' : 'off'}</button><a className="btn" href={yt} target="_blank" rel="noopener noreferrer">Open on YouTube</a><button className="btn p" onClick={onClose}>✕ Close</button></span></div>
      {/* picture-in-picture belongs to the phone's browser; YouTube allows it without Premium for everything except music */}
      <p className="pipnote">Small window while you use other apps: {/iPhone|iPad/.test(navigator.userAgent) ? 'go full screen, then tap the picture-in-picture button.' : 'go full screen, then press Home.'} It depends on your phone’s browser.</p>
    </div>
  </div>, document.body);
}

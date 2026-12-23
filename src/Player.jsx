import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { nice } from './watchfree';

// Player: opens on top of the whole screen, wherever you are on the page (rendered straight into <body>).
// v = { id, t } for one video, or { list, t } for a full series playlist with next/previous episodes.
// Ambient light (like YouTube's ambient mode): the video's own picture, blurred and spread out behind the player.
const AK = 'al:ambient', ambOn = () => { try { return localStorage.getItem(AK) !== 'off'; } catch { return true; } };

export default function Player({ v, onClose }) {
  const [amb, setAmb] = useState(ambOn), pic = v.id || v.v;
  const toggle = () => setAmb(a => { try { localStorage.setItem(AK, a ? 'off' : 'on'); } catch { /* private mode */ } return !a; });
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose(), o = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; addEventListener('keydown', k);
    return () => { document.body.style.overflow = o; removeEventListener('keydown', k); };
  }, []); // eslint-disable-line
  const src = v.list ? `https://www.youtube-nocookie.com/embed/videoseries?list=${v.list}&autoplay=1&rel=0` : `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`;
  const yt = v.list ? `https://www.youtube.com/playlist?list=${v.list}` : `https://www.youtube.com/watch?v=${v.id}`;
  return createPortal(<div className="ytp" role="dialog" aria-modal="true" aria-label={nice(v.t)} onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="ytbox">
      <div className={'ytamb' + (amb ? ' on' : '')}>
        {amb && (pic ? <img className="ambi" src={`https://i.ytimg.com/vi/${pic}/mqdefault.jpg`} alt="" aria-hidden="true" /> : <span className="ambi ambc" aria-hidden="true" />)}
        <div className="ytframe"><iframe title={nice(v.t)} src={src} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /></div>
      </div>
      <div className="ytbar"><span><b>{nice(v.t)}</b>{v.list && <small className="mut">Full series: tap the playlist button in the player to pick an episode</small>}</span>
        <span><button className={'btn amt' + (amb ? ' on' : '')} onClick={toggle} aria-pressed={amb} title="Ambient light">✦ Ambient {amb ? 'on' : 'off'}</button><a className="btn" href={yt} target="_blank" rel="noopener noreferrer">Open on YouTube</a><button className="btn p" onClick={onClose}>✕ Close</button></span></div>
    </div>
  </div>, document.body);
}

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { nice } from './watchfree';

// Player: opens on top of the whole screen, wherever you are on the page (rendered straight into <body>).
// v = { id, t } for one video, or { list, t } for a full series playlist with next/previous episodes.
export default function Player({ v, onClose }) {
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose(), o = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; addEventListener('keydown', k);
    return () => { document.body.style.overflow = o; removeEventListener('keydown', k); };
  }, []); // eslint-disable-line
  const src = v.list ? `https://www.youtube-nocookie.com/embed/videoseries?list=${v.list}&autoplay=1&rel=0` : `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`;
  const yt = v.list ? `https://www.youtube.com/playlist?list=${v.list}` : `https://www.youtube.com/watch?v=${v.id}`;
  return createPortal(<div className="ytp" role="dialog" aria-modal="true" aria-label={nice(v.t)} onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="ytbox">
      <div className="ytframe"><iframe title={nice(v.t)} src={src} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /></div>
      <div className="ytbar"><span><b>{nice(v.t)}</b>{v.list && <small className="mut">Full series: tap the playlist button in the player to pick an episode</small>}</span>
        <span><a className="btn" href={yt} target="_blank" rel="noopener noreferrer">Open on YouTube</a><button className="btn p" onClick={onClose}>✕ Close</button></span></div>
    </div>
  </div>, document.body);
}

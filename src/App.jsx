import { useEffect, useRef } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ADSENSE_CLIENT, TMDB_KEY } from './config';
import About from './pages/About';
import Anime from './pages/Anime';
import Home from './pages/Home';
import Quiz from './pages/Quiz';
import Browse from './pages/Browse';

function Atmos() {
  const glow = useRef();
  useEffect(() => {
    const mm = e => { glow.current?.style.setProperty('--mx', e.clientX + 'px'); glow.current?.style.setProperty('--my', e.clientY + 'px'); };
    addEventListener('pointermove', mm, { passive: true });
    return () => removeEventListener('pointermove', mm);
  }, []);
  return (<>
    <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
    <div className="glow" ref={glow} aria-hidden="true" />
    <div className="petals" aria-hidden="true">{[...Array(14)].map((_, i) => <i key={i} style={{ left: `${(i * 37 + 5) % 100}%`, animationDuration: `${14 + (i % 5) * 3}s`, animationDelay: `-${i * 2.3}s`, scale: String(.6 + (i % 4) * .3) }} />)}</div>
  </>);
}

export default function App() {
  const { pathname } = useLocation(), prog = useRef(), nav = useNavigate();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const sc = () => { const h = document.documentElement; prog.current?.style.setProperty('--p', (h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1)).toFixed(3)); };
    addEventListener('scroll', sc, { passive: true });
    return () => removeEventListener('scroll', sc);
  }, []);
  useEffect(() => {
    if (!ADSENSE_CLIENT) return;
    const s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADSENSE_CLIENT;
    document.head.appendChild(s);
  }, []);
  return (<>
    {pathname === '/' ? <Atmos /> : !pathname.startsWith('/anime/') && <div className="calm" aria-hidden="true" />}
    <div className="prog" ref={prog} aria-hidden="true" />
    <header><div>
      <Link className="logo" to="/"><img className="lgi" src="/logo-round-128.png" width="36" height="36" alt="" /><b className="lt">Anime<span>Live</span></b></Link>
      <nav><NavLink to="/" end>Schedule</NavLink><NavLink to="/quiz">Quiz</NavLink><NavLink to="/about">About</NavLink><form className="sf" onSubmit={e => { e.preventDefault(); const v = new FormData(e.target).get('q').trim(); if (v) nav('/search?q=' + encodeURIComponent(v)); }}><input name="q" placeholder="Search anime" aria-label="Search anime" /></form></nav>
    </div></header>
    <main><div className="page" key={pathname}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/anime/:id" element={<Anime />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/genre/:g" element={<Browse />} />
        <Route path="/search" element={<Browse />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<p>Page not found. <Link to="/">Back to the schedule</Link></p>} />
      </Routes>
    </div></main>
    <footer>
      <div className="fw">
        <div className="flogo"><img className="lgi" src="/logo-round-128.png" width="96" height="96" alt="" /><b className="lt">Anime<span>Live</span></b></div>
        <div className="fgrid">
          <p>Your daily anime schedule, trending shows and legal places to watch in Hindi, English and more.</p>
          <div><h4>Explore</h4><Link to="/">Airing schedule</Link><Link to="/quiz">Character quiz</Link></div>
          <div><h4>Info</h4><Link to="/about">About &amp; privacy</Link><a href="https://anilist.co" rel="noopener noreferrer">Data by AniList</a></div>
        </div>
        <p className="note">Unofficial fan site. We do not host or stream any video. All titles and images belong to their owners.</p>
        {TMDB_KEY && <p className="note">Title logos: this product uses the TMDB API but is not endorsed or certified by TMDB.</p>}
        <button className="btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top</button>
      </div>
    </footer>
  </>);
}

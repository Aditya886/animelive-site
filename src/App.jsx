import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Safe, load } from './Safe';
import { TMDB_KEY } from './config';
const About = lazy(load(() => import('./pages/About')));
const Privacy = lazy(load(() => import('./pages/Privacy')));
const Terms = lazy(load(() => import('./pages/Terms')));
const Manga = lazy(load(() => import('./pages/Manga')));
const MangaDetail = lazy(load(() => import('./pages/MangaDetail')));
const PepperList = lazy(load(() => import('./pages/Comics').then(m => ({ default: m.PepperList }))));
const PepperReader = lazy(load(() => import('./pages/Comics').then(m => ({ default: m.PepperReader }))));
const Issue = lazy(load(() => import('./pages/Library').then(m => ({ default: m.Issue }))));
const Library = lazy(load(() => import('./pages/Library').then(m => ({ default: m.Library }))));
const Series = lazy(load(() => import('./pages/Library').then(m => ({ default: m.Series }))));
const ComicDetail = lazy(load(() => import('./pages/ComicsHub').then(m => ({ default: m.ComicDetail }))));
const ComicsHub = lazy(load(() => import('./pages/ComicsHub').then(m => ({ default: m.ComicsHub }))));
const ComicWiki = lazy(load(() => import('./pages/ComicsHub').then(m => ({ default: m.ComicWiki }))));
const MovieDetail = lazy(load(() => import('./pages/Movies').then(m => ({ default: m.MovieDetail }))));
const Movies = lazy(load(() => import('./pages/Movies').then(m => ({ default: m.Movies }))));
const Sections = lazy(load(() => import('./pages/Sections')));
const WatchFree = lazy(load(() => import('./pages/WatchFree')));
const Vlogs = lazy(load(() => import('./pages/Vlogs')));
const Games = lazy(load(() => import('./pages/Games'))), RaceGame = lazy(load(() => import('./pages/RaceGame'))), SpellShow = lazy(load(() => import('./pages/SpellShow'))), Soon = lazy(load(() => import('./pages/Games').then(m => ({ default: m.Soon }))));
const Guides = lazy(load(() => import('./pages/Guides'))), Guide = lazy(load(() => import('./pages/Guides').then(m => ({ default: m.Guide })))), Contact = lazy(load(() => import('./pages/About').then(m => ({ default: m.Contact })))), Policy = lazy(load(() => import('./pages/About').then(m => ({ default: m.Policy }))));
const Schedule = lazy(load(() => import('./pages/Schedule')));
const Music = lazy(load(() => import('./pages/Music')));
import { SeoAbout } from './SeoAbout';
import { GAMES_LIVE, GAMES_OPEN } from './site';
import { MusicProvider } from './MusicPlayer';
const Countdown = lazy(load(() => import('./pages/Countdown')));
const MyList = lazy(load(() => import('./pages/MyList')));
import { useMyList } from './mylist';
const Anime = lazy(load(() => import('./pages/Anime')));
import Home from './pages/Home';
const Quiz = lazy(load(() => import('./pages/Quiz')));
const Browse = lazy(load(() => import('./pages/Browse')));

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

const MORE = [['/schedule', 'Anime schedule'], ['/guides', 'Guides'], ['/games', 'Games'], ['/music', 'Music'], ['/vlogs', 'Vlogs'], ['/movies', 'Movies'], ['/comics', 'Comics'], ['/manga', 'Manga'], ['/countdown', 'Countdown'], ['/read', 'Free comics'], ['/quiz', 'Anime quiz'], ['/sections', 'All sections']];
function MoreMenu() {
  const [open, setOpen] = useState(false), box = useRef(), { pathname } = useLocation(), n = useMyList().length;
  const active = MORE.some(([to]) => pathname.startsWith(to)) || pathname.startsWith('/my-list');
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { if (!open) return;
    const off = e => { if (!box.current?.contains(e.target)) setOpen(false); }, esc = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); }; }, [open]);
  return (<span className="more" ref={box}>
    <button type="button" className={'morebtn' + (active ? ' active' : '')} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(o => !o)}>More{n > 0 && <span className="badge">{n}</span>}<span className="chev" aria-hidden="true">▾</span></button>
    {open && <div className="moremenu" role="menu">
      <NavLink role="menuitem" to="/my-list" className="mylink">My List{n > 0 && <span className="badge">{n}</span>}</NavLink>
      {MORE.map(([to, l]) => <NavLink role="menuitem" key={to} to={to}>{l}</NavLink>)}
    </div>}
  </span>);
}

function OldRead() { const { n } = useParams(); return <Navigate to={`/read/pc/${n}`} replace />; }

export default function App() {
  const { pathname } = useLocation(), prog = useRef(), nav = useNavigate();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const sc = () => { const h = document.documentElement; prog.current?.style.setProperty('--p', (h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1)).toFixed(3)); };
    addEventListener('scroll', sc, { passive: true });
    return () => removeEventListener('scroll', sc);
  }, []);
  return (<MusicProvider>
    {pathname === '/' ? <Atmos /> : !/^\/(anime|manga)\/(k\/)?\d|^\/(comics|movies)\/./.test(pathname) && <div className="calm" aria-hidden="true" />}
    <div className="prog" ref={prog} aria-hidden="true" />
    <header><div>
      <Link className="logo" to="/"><img className="lgi" src="/logo-round-128.png" width="36" height="36" alt="" /><b className="lt">Anime<span>Live</span></b></Link>
      <nav><span className="nl"><NavLink to="/" end>Home</NavLink><NavLink to="/watch-free">Watch free</NavLink><MoreMenu /></span><form className="sf" onSubmit={e => { e.preventDefault(); const v = new FormData(e.target).get('q').trim(); if (v) nav('/search?q=' + encodeURIComponent(v)); }}><input name="q" placeholder="Search anime" aria-label="Search anime" /></form></nav>
    </div></header>
    <main><div className="page" key={pathname}>
      <Safe at={pathname}>
      <Suspense fallback={<div className="rload" aria-busy="true"><div className="skels"><i /><i /><i /><i /><i /><i /></div></div>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/anime/:id" element={<Anime />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/manga" element={<Manga />} />
        <Route path="/manga/genre/:g" element={<Manga />} />
        <Route path="/manga/k/:id" element={<MangaDetail k />} />
        <Route path="/manga/:id" element={<MangaDetail />} />
        <Route path="/watch-free" element={<WatchFree />} />
        <Route path="/cartoons/*" element={<Navigate to="/watch-free?tab=cartoons" replace />} />
        <Route path="/games" element={<Games />} />
        <Route path="/games/animelive-horizon" element={GAMES_OPEN ? <RaceGame /> : <Soon />} />
        <Route path="/games/hollow-comet" element={GAMES_OPEN ? <SpellShow /> : <Soon />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/countdown" element={<Countdown />} />
        <Route path="/my-list" element={<MyList />} />
        <Route path="/movies" element={<Movies />} />
        <Route path="/movies/:title" element={<MovieDetail />} />
        <Route path="/comics" element={<ComicsHub />} />
        <Route path="/comics/w/:key/:title" element={<ComicWiki />} />
        <Route path="/comics/:slug" element={<ComicDetail />} />
        <Route path="/read" element={<Library />} />
        <Route path="/read/pc" element={<PepperList />} />
        <Route path="/read/pc/:n" element={<PepperReader />} />
        <Route path="/read/s/:slug" element={<Series />} />
        <Route path="/read/s/:slug/:id" element={<Issue />} />
        <Route path="/read/:n" element={<OldRead />} />
        <Route path="/genre/:g" element={<Browse />} />
        <Route path="/search" element={<Browse />} />
        <Route path="/vlogs" element={<Vlogs />} />
        <Route path="/music/*" element={<Music />} />
        <Route path="/vlogs/:cat" element={<Vlogs />} />
        <Route path="/sections" element={<Sections />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/editorial-policy" element={<Policy />} />
        <Route path="/guides" element={<Guides />} />
        <Route path="/guides/:slug" element={<Guide />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="*" element={<p>Page not found. <Link to="/">Back to the schedule</Link></p>} />
      </Routes>
      </Suspense>
      </Safe>
      <Safe small at={pathname}><SeoAbout path={pathname.replace(/\/+$/, '') || '/'} /></Safe>
    </div></main>
    <footer>
      <div className="fw">
        <div className="flogo"><img className="lgi" src="/logo-round-128.png" width="96" height="96" alt="" /><b className="lt">Anime<span>Live</span></b></div>
        <div className="fgrid">
          <div className="fabout">
            <p>AnimeLive is your free daily guide to anime, manga, comics and movies. See today&rsquo;s anime schedule in your own time zone, count down to new episodes, read our own guides, and find official places to watch.</p>
            <p className="fbadges"><span>Free</span><span>Original guides</span>{GAMES_LIVE && <span>Own games</span>}<span>No sign-up</span></p>
            <p className="fpop"><b>Popular:</b> <Link to="/watch-free">Hindi dubbed anime</Link><Link to="/">Anime schedule today</Link><Link to="/watch-free?tab=cartoons">Cartoons in Hindi</Link><Link to="/vlogs/food">Food vlogs</Link><Link to="/movies">Upcoming movies</Link><Link to="/manga">Manhwa</Link><Link to="/read">Free comics</Link></p>
          </div>
          <div><h4>Watch &amp; listen</h4><Link to="/schedule">Anime schedule</Link><Link to="/music">Music</Link><Link to="/games">Games</Link><Link to="/watch-free">Watch anime free</Link><Link to="/watch-free?tab=cartoons">Cartoons</Link><Link to="/vlogs">Vlogs</Link><Link to="/movies">Movies</Link><Link to="/countdown">Release countdowns</Link></div>
          <div><h4>Read &amp; more</h4><Link to="/guides">Guides</Link><Link to="/manga">Manga</Link><Link to="/comics">Comics</Link><Link to="/read">Free comics</Link><Link to="/quiz">Character quiz</Link><Link to="/my-list">My List</Link></div>
          <div><h4>Company</h4><Link to="/sections">All sections</Link><Link to="/about">About us</Link><Link to="/contact">Contact</Link><Link to="/editorial-policy">How we work</Link><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms &amp; Disclaimer</Link></div>
        </div>
        <p className="note">AnimeLive is an independent fan site. We do not host or stream any video. All titles and images belong to their respective owners.</p>
        <p className="note">&copy; {new Date().getFullYear()} AnimeLive &middot; Anime information provided by <a href="https://anilist.co" rel="noopener noreferrer">AniList</a>.</p>
        {TMDB_KEY && <p className="note">Title logos: this product uses the TMDB API but is not endorsed or certified by TMDB.</p>}
        <button className="btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top</button>
      </div>
    </footer>
  </MusicProvider>);
}

import { Link, useLocation } from 'react-router-dom';
import Ad from '../Ad';
import { GAMES_LIVE, GAMES_OPEN } from '../site';
import { useTheme, useTitle } from '../ui';
import '../games/games.css';

const L = [['/quiz', '/gamecards/quiz.webp', 'Anime quiz', 'Six quick questions that tell you which anime character type you are, with shows to match.'], ['/games/animelive-horizon', '/gamecards/animelive-horizon.webp', 'AnimeLive Horizon', '3D racing in a Japanese mountain valley: a V12 hybrid, five rivals, free drive, changing weather and a car studio.', 1], ['/games/hollow-comet', '/gamecards/hollow-comet.webp', 'Hollow Comet', 'An interactive 3D fantasy ability with lightning, smoke and a shattering impact. Control the camera and time.', 1]];
export default function Games() {
  useTheme('#e8365d'); useTitle('Games | AnimeLive');
  const list = GAMES_LIVE ? [L[1], L[2], L[0]] : L;
  return (<><section className="mhead"><div><span className="kick">Play in your browser</span><h1 className="gt">{GAMES_LIVE ? 'Free games' : 'Games'}</h1><p className="mut">{GAMES_LIVE ? 'Original games made for AnimeLive. No download and no sign-up.' : 'Play the quiz now. Our own 3D games are still being tested and will open here soon.'}</p></div></section>
    <div className="gx-cards">{list.map(([to, img, t, d, g]) => { const wait = g && !GAMES_LIVE, C = wait && !GAMES_OPEN ? 'div' : Link;
      return <C key={to} className={'gx-card' + (wait ? ' soon' : '')} {...(C === Link ? { to } : {})}><div className="gx-pic"><img src={img} width="960" height="540" loading="lazy" alt="" />{wait && <span className="gx-soon">Coming soon</span>}</div><div><b>{t}</b><p>{d}</p>{wait && GAMES_OPEN && <p className="gx-test">Only on your computer: click to test it.</p>}</div></C>; })}</div>
    <Ad slot="browse" /></>);
}
// Shown on the live site at a game's own address until the games open.
export function Soon() {
  const { pathname } = useLocation(), g = L.find(x => x[0] === pathname.replace(/\/+$/, '')) || L[1]; useTheme('#e8365d'); useTitle(g[2] + ' – coming soon | AnimeLive');
  return (<section className="gx-wait"><div className="gx-pic"><img src={g[1]} width="960" height="540" alt="" /><span className="gx-soon">Coming soon</span></div><h1>{g[2]}</h1><p className="mut">{g[3]}</p><p>We are still testing this game. It will open on this page when it is ready.</p><p><Link className="btn" to="/quiz">Play the anime quiz</Link> <Link className="btn" to="/games">All games</Link></p></section>);
}

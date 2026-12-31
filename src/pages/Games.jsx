import { Link } from 'react-router-dom';
import Ad from '../Ad';
import { useTheme, useTitle } from '../ui';
import '../games/games.css';

const L = [['/games/animelive-horizon', '/gamecards/animelive-horizon.webp', 'AnimeLive Horizon', '3D racing in a Japanese mountain valley: a V12 hybrid, five rivals, free drive, changing weather and a car studio.'], ['/games/hollow-comet', '/gamecards/hollow-comet.webp', 'Hollow Comet', 'An interactive 3D fantasy ability with lightning, smoke and a shattering impact. Control the camera and time.'], ['/quiz', '/gamecards/quiz.webp', 'Anime quiz', 'Guess the anime from its picture and see how many you know.']];
export default function Games() {
  useTheme('#e8365d'); useTitle('Games | AnimeLive');
  return (<><section className="mhead"><div><span className="kick">Play in your browser</span><h1 className="gt">Free games</h1><p className="mut">Original games made for AnimeLive. No download and no sign-up.</p></div></section>
    <div className="gx-cards">{L.map(([to, img, t, d]) => <Link key={to} className="gx-card" to={to}><img src={img} width="960" height="540" loading="lazy" alt="" /><div><b>{t}</b><p>{d}</p></div></Link>)}</div>
    <Ad slot="browse" /></>);
}

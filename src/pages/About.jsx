import { Link } from 'react-router-dom';
import { CONTACT_EMAIL } from '../config';
import { useTheme, useTitle } from '../ui';
export default function About() {
  useTheme();
  useTitle('About AnimeLive & Contact', 'AnimeLive is a free anime airing schedule, trending list and where-to-watch guide. Learn what we do and how to contact us.');
  return (<div className="prose">
    <h1>About AnimeLive</h1>
    <p>AnimeLive helps anime fans keep track of what is airing and where to watch it legally. Every day we show the airing schedule in your own time zone, what is trending, the season's new shows, top-rated series, upcoming releases and films.</p>
    <h2>What you will find here</h2>
    <p>Each anime has its own page with a synopsis, genres, score, characters, related titles and a “Where to watch” guide. That guide points to licensed streaming services and official sources, grouped by language such as Hindi and English where available. We also publish a character quiz for fun.</p>
    <h2>Our approach</h2>
    <p>AnimeLive does not host, stream or distribute video, and we do not link to unlicensed copies. We want to send viewers to the services that support the creators and studios behind the shows they love.</p>
    <p>Anime information and images are supplied by <a href="https://anilist.co" rel="noopener noreferrer">AniList</a>. Titles, artwork and trademarks belong to their respective owners, and AnimeLive is not affiliated with or endorsed by AniList or any streaming service.</p>
    <h2>Contact</h2>
    <p>Questions, corrections, partnership enquiries or copyright concerns: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We aim to reply within a few business days.</p>
    <p className="note">See also our <Link to="/privacy">Privacy Policy</Link> and <Link to="/terms">Terms &amp; Disclaimer</Link>.</p>
  </div>);
}

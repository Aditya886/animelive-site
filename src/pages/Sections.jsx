import { Link } from 'react-router-dom';
import { CATS } from '../comicdb';
import { SERIES } from '../library';
import { LISTS } from '../movies';
import { GAMES_LIVE } from '../site';
import { Rv, useTheme, useTitle } from '../ui';

export const SECTIONS = [
  { to: '/guides', n: 'Guides', d: 'Our own articles: release times in India, sub or dub, how to read manga and more.', k: 'Read' },
  { to: '/schedule', n: 'Anime airing schedule', d: "Which anime episodes air today and this week, in your own time zone, with countdowns.", k: 'Anime' },
  { to: '/', n: 'Trending anime', d: 'The anime everyone is watching right now, ranked.', k: 'Anime' },
  { to: '/search', n: 'Search anime', d: 'Find any anime and see where to watch it legally in Hindi and English.', k: 'Anime' },
  { to: '/watch-free', n: 'Watch anime free', d: 'Official full episodes in Hindi, Tamil, Telugu and English, free and legal, playing right here.', k: 'Watch' },
  { to: '/vlogs', n: 'Vlogs', d: 'Top YouTube vloggers by kind: food, gaming and streaming, study, outdoor games, daily life, travel, tech and comedy.', k: 'Watch' },
  { to: '/watch-free?tab=cartoons', n: 'Cartoons', d: 'Free cartoon videos from Pogo, Chhota Bheem, Cartoon Network, Nickelodeon and more.', k: 'Watch' },
  { to: '/games', n: 'Games', d: GAMES_LIVE ? 'Original free 3D games you can play in the browser, and the anime quiz.' : 'The anime quiz, with our own 3D games coming soon.', k: 'Anime' },
  { to: '/countdown', n: 'Release countdowns', d: 'Live countdowns to new episodes, upcoming anime and movies.', k: 'Anime' },
  { to: '/my-list', n: 'My List', d: 'Save shows, see your own episode schedule and add calendar reminders.', k: 'You' },
  { to: '/manga', n: 'Manga, manhwa & manhua', d: 'Trending, top-rated and ongoing manga with official places to read.', k: 'Manga' },
  { to: '/comics', n: 'Comics', d: 'Thousands of Marvel, DC, Image, Dark Horse and IDW comics, webtoons and manhwa.', k: 'Comics' },
  { to: '/read', n: 'Read comics free', d: 'Complete free comics: Pepper&Carrot and Golden Age classics, page by page.', k: 'Comics' },
  { to: '/comics?tab=watch', n: 'Free cartoons', d: 'Classic 1940s Superman cartoons, free to watch.', k: 'Watch' },
  { to: '/movies', n: 'Upcoming Hollywood movies', d: 'Release dates, trailers and where to watch new and upcoming movies.', k: 'Movies' },
  { to: '/movies?tab=marvel', n: 'Marvel & DC movies', d: 'Every Marvel and DC film with trailers and streaming links.', k: 'Movies' },
  { to: '/quiz', n: 'Anime quiz', d: 'Six quick questions that tell you which anime character type you are.', k: 'Fun' }
];
const AG = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller', 'Mecha', 'Music'];

// Grid used on the home page.
export function Explore() {
  return (<Rv as="section" className="explore">
    <h2 className="sh">Explore AnimeLive</h2>
    <p className="mut">AnimeLive is your free guide to anime, manga, comics and movies: today's anime airing schedule, trending anime, manga and webtoons to read, Marvel and DC comics, upcoming Hollywood releases, and the legal places to watch and read them in Hindi, English and more.</p>
    <div className="xgrid">{SECTIONS.map(s => <Link key={s.n} className="xcard" to={s.to}><span className="kick">{s.k}</span><b>{s.n}</b><small className="mut">{s.d}</small></Link>)}</div>
    <p className="ctr"><Link className="btn" to="/sections">See all sections</Link></p>
  </Rv>);
}

export default function Sections() {
  useTheme();
  useTitle('All Sections – Site Map of AnimeLive', 'Every section of AnimeLive: anime schedule, trending anime, genres, manga, comics, movies, free comics and more.');
  return (<div className="prose sections">
    <h1>All sections</h1>
    <p>Everything on AnimeLive in one place.</p>
    <table className="stable"><thead><tr><th>Section</th><th>What you will find</th></tr></thead>
      <tbody>{SECTIONS.map(s => <tr key={s.n}><td><Link to={s.to}>{s.n}</Link></td><td>{s.d}</td></tr>)}</tbody></table>
    <h2>Anime by genre</h2><p className="links">{AG.map(g => <Link key={g} to={`/genre/${encodeURIComponent(g)}`}>{g} anime</Link>)}</p>
    <h2>Manga by genre</h2><p className="links">{AG.slice(0, 14).map(g => <Link key={g} to={`/manga/genre/${encodeURIComponent(g)}`}>{g} manga</Link>)}</p>
    <h2>Comics by publisher</h2><p className="links">{Object.entries(CATS).map(([k, v]) => <Link key={k} to={`/comics?tab=${k}`}>{v.name} comics</Link>)}</p>
    <h2>Movies</h2><p className="links"><Link to="/movies">Upcoming movies</Link><Link to="/movies?tab=recent">Recently released</Link>{Object.entries(LISTS).map(([k, v]) => <Link key={k} to={`/movies?tab=${k}`}>{v.label} movies</Link>)}</p>
    <h2>Free comics</h2><p className="links"><Link to="/read/pc">Pepper&amp;Carrot</Link>{SERIES.map(s => <Link key={s.slug} to={`/read/s/${s.slug}`}>{s.title}</Link>)}</p>
    <h2>About</h2><p className="links"><Link to="/about">About us</Link><Link to="/contact">Contact</Link><Link to="/editorial-policy">How we work</Link><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms &amp; Disclaimer</Link></p>
  </div>);
}

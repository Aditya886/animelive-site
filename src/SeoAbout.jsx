import { Link } from 'react-router-dom';
import { seoFor } from './seo-content';

// "About this section" block with common questions, shown at the bottom of each main section.
// The same words are in the page HTML for Google (see lib/seo.js), so search engines and visitors see one text.
const LINKS = [['/guides', 'Anime and manga guides'], ['/games', 'Games'], ['/watch-free', 'Watch anime free in Hindi'], ['/watch-free?tab=cartoons', 'Cartoons in Hindi'], ['/vlogs', 'Top YouTube vloggers'], ['/manga', 'Manga & manhwa'], ['/comics', 'Marvel & DC comics'], ['/read', 'Read comics free'], ['/movies', 'Upcoming movies'], ['/countdown', 'Anime countdown']];
export function SeoAbout({ path }) {
  const s = seoFor(path);
  if (!s || !s.p?.length || s.noindex || /^\/(about|privacy|terms|sections|contact|editorial-policy|guides)$/.test(path)) return null;
  return (<section className="seoabout" aria-labelledby="seo-h">
    <h2 id="seo-h" className="sh">About {path === '/' ? 'AnimeLive' : s.h.charAt(0).toLowerCase() + s.h.slice(1)}</h2>
    {s.p.map((x, i) => <p key={i} className="mut">{x}</p>)}
    {s.q?.length > 0 && <div className="faq">{s.q.map(([q, a]) => <details key={q}><summary>{q}</summary><p className="mut">{a}</p></details>)}</div>}
    <nav className="seolinks" aria-label="More on AnimeLive">{LINKS.filter(([to]) => to !== path).map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</nav>
  </section>);
}

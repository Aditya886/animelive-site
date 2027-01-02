import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Ad from '../Ad';
import { AUTHOR_NAME, GUIDES, guide, guideHtml, minutes, next, niceDate } from '../guides';
import { useTheme, useTitle } from '../ui';

const Item = ({ g }) => <Link className="gd" to={'/guides/' + g.slug}><span className="kick">{g.cat}</span><b>{g.t}</b><p className="mut">{g.d}</p></Link>;
export function GuideRow() { return (<section className="gdsec" aria-labelledby="gd-h"><h2 id="gd-h" className="sh">From our guides</h2><div className="gds">{GUIDES.slice(0, 6).map(g => <Item key={g.slug} g={g} />)}</div><p><Link className="btn" to="/guides">All guides</Link></p></section>); }

export default function Guides() {
  useTheme();
  useTitle('Anime & Manga Guides – Plain Answers for Fans in India | AnimeLive', 'Original guides by AnimeLive: release times in India, seasons and cours, sub or dub, how to read manga and more.');
  return (<div className="gdp"><h1>Guides</h1><p className="gdlead">Clear answers to the questions anime and manga fans ask most, written with viewers in India in mind.</p>
    {[...new Set(GUIDES.map(g => g.cat))].map(c => <section key={c}><h2 className="sh">{c}</h2><div className="gds">{GUIDES.filter(g => g.cat === c).map(g => <Item key={g.slug} g={g} />)}</div></section>)}
    <p className="mut">Want to know who writes these and how we check them? See <Link to="/editorial-policy">how we work</Link>.</p></div>);
}
// Japan is always 3 hours 30 minutes ahead of India.
function Converter() {
  const [v, setV] = useState('23:00'), [jp, setJp] = useState(true), [h, m] = v.split(':').map(Number), ok = v && !Number.isNaN(h + m);
  const r = ok ? h * 60 + m + (jp ? -210 : 210) : 0, w = (r + 1440) % 1440, out = new Date(2020, 0, 1, Math.floor(w / 60), w % 60).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  return (<div className="conv"><b>{jp ? 'Japan time to India time' : 'India time to Japan time'}</b><div><label>{jp ? 'Time in Japan (JST)' : 'Time in India (IST)'}<input type="time" value={v} onChange={e => setV(e.target.value)} /></label>
    <p aria-live="polite">{ok ? <><strong>{out}</strong> {jp ? 'in India' : 'in Japan'}{r < 0 ? ', the day before' : r >= 1440 ? ', the next day' : ''}</> : 'Enter a time'}</p></div><button className="btn" onClick={() => setJp(!jp)}>Switch direction</button></div>);
}
export function Guide() {
  const g = guide(useParams().slug), nav = useNavigate();
  useTheme(); useTitle(g ? g.t + ' | AnimeLive' : 'Guide not found', g?.d);
  if (!g) return <p>This guide does not exist. <Link to="/guides">See all guides</Link></p>;
  // links inside the text stay inside the app
  const go = e => { const a = e.target.closest('a'); if (a && a.getAttribute('href')?.startsWith('/') && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); nav(a.getAttribute('href')); } };
  return (<article className="gdp art"><p className="gdback"><Link to="/guides">Guides</Link></p><h1>{g.t}</h1><p className="gdlead">{g.d}</p>
    <p className="mut gdby">By <Link to="/about">{AUTHOR_NAME}</Link>, <time dateTime={g.date}>{niceDate(g.date)}</time>. {minutes(g)} minute read.</p>
    {g.slug === 'anime-release-time-in-india' && <Converter />}
    <div className="gdbody" onClick={go} dangerouslySetInnerHTML={{ __html: guideHtml(g) }} />
    <Ad slot="guide" />
    <h2 className="sh">Read next</h2><div className="gds">{next(g).map(n => <Item key={n.slug} g={n} />)}</div></article>);
}

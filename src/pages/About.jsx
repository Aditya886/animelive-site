import { Link } from 'react-router-dom';
import { CONTACT_EMAIL } from '../config';
import { ABOUT, CONTACT, POLICY } from '../seo-content';
import { AUTHOR, GAMES_LIVE } from '../site';
import { useTheme, useTitle } from '../ui';
// The words live in seo-content.js, so visitors and Google read the same text.
const mail = t => t.split(CONTACT_EMAIL).flatMap((x, i) => i ? [<a key={i} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>, x] : [x]);
const Lead = ({ x }) => { const i = x.indexOf(':'); return i > 0 && i < 20 ? <p><strong>{x.slice(0, i)}.</strong> {x.slice(i + 2).replace(/^./, c => c.toUpperCase())}</p> : <p>{mail(x)}</p>; };
export default function About() {
  useTheme(); useTitle('About AnimeLive', 'Who makes AnimeLive, what we write and build, and how we treat copyright.');
  return (<div className="prose"><h1>About AnimeLive</h1>{AUTHOR && <p>AnimeLive is made by <strong>{AUTHOR}</strong>.</p>}{ABOUT.map(x => <p key={x}>{x}</p>)}
    <h2>Start here</h2><p><Link to="/guides">Read our guides</Link>, <Link to="/schedule">see what airs this week</Link> or {GAMES_LIVE ? <Link to="/games">play our games</Link> : <Link to="/quiz">try the anime quiz</Link>}.</p>
    <h2>More about us</h2><p>Read <Link to="/editorial-policy">how we work</Link>, or <Link to="/contact">get in touch</Link>. Our <Link to="/privacy">Privacy Policy</Link> and <Link to="/terms">Terms</Link> explain the legal side.</p></div>);
}
export function Contact() { useTheme(); useTitle('Contact AnimeLive', 'How to reach AnimeLive about corrections, copyright, partnerships or a problem with the site.'); return <div className="prose"><h1>Contact</h1>{CONTACT.map(x => <Lead key={x} x={x} />)}</div>; }
export function Policy() { useTheme(); useTitle('How We Write and Check Our Guides | AnimeLive', 'Who writes AnimeLive, how guides are checked and corrected, and how adverts are kept separate.'); return <div className="prose"><h1>How we work</h1>{POLICY.map(x => <Lead key={x} x={x} />)}<p>Questions? <Link to="/contact">Contact us</Link>.</p></div>; }

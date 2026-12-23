import { useState } from 'react';
import { Link } from 'react-router-dom';
import Player from './Player';
import ChannelPlay from './ChannelPlay';
import { CHANNELS, seriesFor, thumb } from './watchfree';
import { ls } from './api';
import { LANGS, PROVIDERS, REGIONS, defaultRegion } from './providers';
import { Rv } from './ui';
const LN = { hi: 'Hindi', en: 'English', ta: 'Tamil', te: 'Telugu' };

export default function Watch({ t, alt, links }) {
  const free = seriesFor(t, alt), [pv, setPv] = useState(null), [open, setOpen] = useState(null);
  const [r, setR] = useState(() => ls('region') || defaultRegion());
  const [lg, setLg] = useState(r === 'IN' ? 'hi' : 'en');
  const st = links.filter(l => l.type === 'STREAMING');
  const rows = PROVIDERS.filter(p => p.r.includes(r) && (lg === 'all' || p.l.includes(lg)))
    .map(p => { const d = st.find(l => l.site.toLowerCase().includes(p.k)); return { ...p, href: d ? d.url : p.u(t), d: !!d }; })
    .sort((a, b) => b.d - a.d);
  const groups = [['Free to watch', rows.filter(p => p.f)], ['Subscription and free tiers', rows.filter(p => !p.f)]];
  return (<Rv>
    <h2>Where to watch</h2>
    {free.length > 0 && <div className="freeser"><h3 className="gh">Watch free on AnimeLive</h3><div className="vgrid">{free.map(s => (
      <button key={s.list} className="vcard" onClick={() => setPv(s)} style={{ '--cc': s.lang === 'Hindi' ? '#ff7a1a' : CHANNELS[s.ch].color }}>
        <span className="vth"><img loading="lazy" src={thumb(s.v)} alt="" /><span className="play">▶</span><span className="vlang">{s.lang}</span><span className="vfull">Full series</span></span>
        <b>{s.t}</b><small className="mut">Official · {CHANNELS[s.ch].n}</small></button>))}</div></div>}
    {pv && <Player v={pv} onClose={() => setPv(null)} />}
    <Link className="freecta wfcta" to="/watch-free"><span className="kick">Free &amp; official</span><b>Watch anime free on AnimeLive</b><small>Full episodes in Hindi, Tamil, Telugu and English from the official channels.</small><span className="go d">Watch free</span></Link>
    <div className="ctl">
      <div className="seg" role="group" aria-label="Audio language">{LANGS.map(([k, v]) => <button key={k} className={lg === k ? 'on' : ''} onClick={() => setLg(k)}>{v}</button>)}</div>
      <label className="mut">Region <select value={r} onChange={e => { setR(e.target.value); ls('region', e.target.value); setLg(e.target.value === 'IN' ? 'hi' : 'en'); }}>
        {Object.entries(REGIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
    </div>
    {groups.map(([h, list]) => list.length > 0 && (<div key={h}>
      <h3 className="gh">{h}</h3>
      <div className="pl">{list.map(p => p.yt ? (
        <div key={p.n} className={'prwrap' + (open === p.n ? ' on' : '')}>
          <button className="pr" onClick={() => setOpen(open === p.n ? null : p.n)} style={{ '--bc': p.bc }} aria-expanded={open === p.n}>
            <span className="mono" aria-hidden="true">{p.n[0]}</span>
            <span><b>{p.n}</b> <span className={'tag ' + (p.f ? 'free' : 'paid')}>{p.cost}</span>
              <small className="mut">{p.a}</small>
              <span className="chips">{p.l.map(x => <span key={x}>{LN[x]}</span>)}</span></span>
            <span className="go d">{open === p.n ? 'Hide' : '▶ Play here'}</span>
          </button>
          {open === p.n && <ChannelPlay k={p.yt} title={t} name={p.n} color={p.bc} href={p.href} />}
        </div>) : (
        <a key={p.n} className="pr" href={p.href} target="_blank" rel="noopener noreferrer" style={{ '--bc': p.bc }}>
          <span className="mono" aria-hidden="true">{p.n[0]}</span>
          <span><b>{p.n}</b> <span className={'tag ' + (p.f ? 'free' : 'paid')}>{p.cost}</span>
            <small className="mut">{p.a}</small>
            <span className="chips">{p.l.map(x => <span key={x}>{LN[x]}</span>)}</span></span>
          <span className={'go' + (p.d ? ' d' : '')}>{p.d ? 'Watch now' : 'Find title'}</span>
        </a>))}
      </div></div>))}
    {!rows.length && <p className="mut">No licensed service matches this language in your region. Try “All”.</p>}
    <p className="note">“Watch now” opens this exact title. “Find title” searches that service. “Play here” plays episodes from the official YouTube channel on this page. Availability, price and dubs differ by title and country, so confirm on the service. We only list licensed services and are not affiliated with any of them.</p>
  </Rv>);
}

import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ALL_IDS, CAT, NET_CH, channelsFor, search, show, shows, upcoming } from '../cartoons';
import { TOONS, findOnChannel, nice, thumb } from '../watchfree';
import { titleStyle } from '../titleStyle';
import { Title } from './Anime';
import { Mini } from './Countdown';
import Player from '../Player';
import ChannelPlay from '../ChannelPlay';
import Ad from '../Ad';
import { Count, Fav, Msg, Rv, useTheme, useTitle } from '../ui';

const C = '#29b6f6';
function useLoad(fn, deps) {
  const [s, set] = useState({ loading: true });
  useEffect(() => { let ok = true; set({ loading: true }); fn().then(d => ok && set({ data: d }), e => ok && set({ error: e })); return () => { ok = false; }; }, deps); // eslint-disable-line
  return s;
}
const TCard = ({ s }) => (
  <Link className="card ccard" to={`/cartoons/${s.id}`} style={{ '--cc': C }}>
    <div className="ccov">{s.img ? <img loading="lazy" src={s.img} alt="" /> : <div className="tcard"><b>{s.name}</b></div>}
      <Fav item={{ key: 'cartoon:' + s.id, k: 'cartoon', t: s.name, img: s.img, to: `/cartoons/${s.id}` }} /></div>
    <div className="cm"><b>{s.name}</b><small>{[s.net, s.year].filter(Boolean).join(' · ')}</small></div>
  </Link>
);
const Credit = () => <p className="note">Show and episode information from <a href="https://www.tvmaze.com" rel="noopener noreferrer">TVmaze</a> (CC BY-SA).</p>;

function Upcoming() {
  const s = useLoad(upcoming, []);
  return <Msg s={s}>{() => !s.data.length ? <p className="mut">No new cartoon episodes are listed for this week yet.</p> : <div className="eplist">{s.data.slice(0, 40).map(e => (
    <Link key={e.id} className="eprow" to={`/cartoons/${e.show.id}`}>
      {e.show.img ? <img src={e.show.img} alt="" loading="lazy" /> : <span />}
      <span className="epi"><b>{e.show.name}</b><small className="mut">S{e.s}{e.n ? ` E${e.n}` : ''} · {e.name}{e.show.net ? ' · ' + e.show.net : ''}</small></span>
      <span className="epw"><small className="mut">{new Date(e.at || e.date).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', ...(e.at ? { hour: 'numeric', minute: '2-digit' } : {}) })}</small><Mini t={new Date(e.at || e.date + 'T00:00:00').getTime()} /></span>
    </Link>))}</div>}</Msg>;
}
function Shelf({ ids }) {
  const s = useLoad(() => shows(ids), [ids.join()]);
  return <Msg s={s}>{() => <div className="grid">{s.data.map(x => <TCard key={x.id} s={x} />)}</div>}</Msg>;
}
function Search({ q }) {
  const s = useLoad(() => search(q), [q]);
  return <Msg s={s}>{() => s.data.length ? <div className="grid">{s.data.map(x => <TCard key={x.id} s={x} />)}</div> : <p className="mut">No cartoon found with that name.</p>}</Msg>;
}

const TABS = [['india', 'Popular in India'], ['classic', 'Classics'], ['modern', 'Modern hits'], ['kids', 'Little kids'], ['new', 'New episodes this week']];
export function Cartoons() {
  const [sp, setSp] = useSearchParams(), tab = sp.get('tab') || 'india', q = sp.get('q') || '';
  useTheme(C);
  useTitle('Cartoons – All Episodes, New Episodes & Where to Watch Free | AnimeLive', 'Every season and episode of your favourite cartoons, old and new: Motu Patlu, Shinchan, Doraemon, Tom and Jerry, Ben 10, SpongeBob and more, with upcoming episodes and free official videos.');
  return (<>
    <section className="mhead"><div><span className="kick">Old &amp; new cartoons</span><h1 className="gt">Cartoons</h1>
      <p className="mut">Every season and episode of your favourite cartoons, new episodes coming this week, and free official videos from Pogo, Cartoon Network, Nickelodeon and more.</p></div>
      <form className="sf msf" onSubmit={e => { e.preventDefault(); const v = new FormData(e.target).get('q').trim(); setSp(v ? { q: v } : {}, { replace: true }); }}><input name="q" defaultValue={q} placeholder="Search cartoons" aria-label="Search cartoons" /></form>
    </section>
    <Link className="freecta" to="/watch-free?tab=cartoons"><span className="kick">Free &amp; official</span><b>Watch cartoons free</b><small>Pogo, Chhota Bheem, Discovery Kids, Cartoon Network, Nickelodeon and Looney Tunes videos, playing right here.</small><span className="go d">Watch now</span></Link>
    {q ? <><h2 className="sh">Results for “{q}”</h2><Search q={q} /></> : <>
      <div className="seg dtabs ctabs" role="tablist" aria-label="Cartoon lists">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setSp(k === 'india' ? {} : { tab: k }, { replace: true })}>{l}</button>)}</div>
      <div className="dbody" key={tab}>{tab === 'new' ? <Upcoming /> : <Shelf ids={CAT[tab].ids} />}</div>
    </>}
    <Ad slot="browse" />
    <Credit />
  </>);
}

// Free official videos of this cartoon from its network's YouTube channel, playing here.
function FreeClips({ name, netName }) {
  const k = channelsFor(name, netName)[0]; if (!k) return null;
  const ch = TOONS[k];
  return (<Rv as="section"><h2 className="sh">Watch free</h2><ChannelPlay k={k} title={name} name={ch.n} color={ch.color} href={`https://www.youtube.com/${ch.handle}/search?query=${encodeURIComponent(name)}`} limit={8} /></Rv>);
}

// Panel under an episode: finds it on the official channels and plays it here.
function EpisodePanel({ show: sh, e, onPlay }) {
  const chans = channelsFor(sh.name, sh.net), [st, set] = useState({ loading: true });
  useEffect(() => { let ok = true; set({ loading: true });
    (async () => {
      for (const k of chans) { try { const d = await findOnChannel(k, `${sh.name} ${e.name}`); if (d.length) return { exact: true, k, items: d }; } catch { /* next channel */ } }
      for (const k of chans) { try { const d = await findOnChannel(k, sh.name); if (d.length) return { exact: false, k, items: d }; } catch { /* next */ } }
      return { items: [] };
    })().then(d => ok && set({ data: d }));
    return () => { ok = false; }; }, [e.id]); // eslint-disable-line
  const where = <a className="btn" href={`https://www.justwatch.com/in/search?q=${encodeURIComponent(sh.name)}`} target="_blank" rel="noopener noreferrer">Where to stream full episodes</a>;
  if (st.loading) return <div className="eppanel"><div className="skels"><i /><i /><i /></div><small className="mut">Looking for this episode on the official channels…</small></div>;
  const d = st.data, ch = d.k && TOONS[d.k];
  return (<div className="eppanel">
    {d.items.length ? <>
      <p className="mut">{d.exact ? <>Found on <b>{ch.n}</b>. Press play to watch here.</> : <>This exact episode isn't free right now. Here are free videos of <b>{sh.name}</b> from <b>{ch.n}</b>:</>}</p>
      <div className="vgrid">{d.items.slice(0, d.exact ? 4 : 8).map(x => (
        <button key={x.id || x.list} className="vcard" onClick={() => onPlay(x)} style={{ '--cc': ch.color }}>
          <span className="vth">{x.id ? <img loading="lazy" src={thumb(x.id)} alt="" /> : <span className="plth"><b>▶ Playlist</b></span>}<span className="play">▶</span></span>
          <b>{nice(x.t)}</b><small className="mut">Official · {ch.n}</small></button>))}</div>
    </> : <p className="mut">{chans.length ? "This episode isn't available free on the official channels right now." : `${sh.name} has no official free channel we can play here.`}</p>}
    <div className="dcta">{where}</div>
  </div>);
}

export function CartoonShow() {
  const { id } = useParams(), s = useLoad(() => show(+id), [id]), m = s.data, [season, setSeason] = useState(null), [pv, setPv] = useState(null), [openEp, setOpenEp] = useState(null);
  useTheme(C);
  useTitle(m ? `${m.name} – All Episodes, Seasons & Where to Watch | AnimeLive` : 'Cartoons | AnimeLive', m?.summary?.slice(0, 155));
  const ts = useMemo(() => titleStyle(m?.genres || [], +id, m?.name || ''), [m?.name]); // eslint-disable-line
  return <Msg s={s}>{() => {
    const seasons = [...new Set(m.eps.map(e => e.s))], cur = season ?? seasons[seasons.length - 1], list = m.eps.filter(e => e.s === cur);
    const ch = NET_CH[m.net] && TOONS[NET_CH[m.net]];
    const specs = [['Channel', m.net], ['First aired', m.year], ['Status', m.status], ['Seasons', seasons.length || null], ['Episodes', m.eps.length || null], ['Rating', m.rating ? `${m.rating}/10` : null]].filter(([, v]) => v);
    return (<>
      <section className="dh">
        <div className="dbanner brk"><div className={'dbimg' + (m.big ? '' : ' nob')} style={m.big ? { backgroundImage: `url(${m.big})` } : { background: `linear-gradient(120deg,${C},#0a0a18)` }} /><i className="scan" /></div>
        <div className="dmain">
          <div className="holow brk"><div className="poster-img hp ccov">{m.big ? <img src={m.big} alt={m.name} /> : <div className="tcard"><b>{m.name}</b></div>}</div></div>
          <div className="dinfo">
            <div className="chips">{m.genres.map(g => <span key={g}>{g}</span>)}</div>
            <Title t={m.name} ts={ts} />
            <dl className="specs">{specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            {m.next && <div className="next"><span>S{m.next.s} E{m.next.n} “{m.next.name}” airs in</span><Count t={new Date(m.next.at || m.next.date).getTime()} /></div>}
            <div className="dcta"><Fav big item={{ key: 'cartoon:' + m.id, k: 'cartoon', t: m.name, img: m.img, to: `/cartoons/${m.id}` }} />
              <button className="btn p" onClick={() => document.getElementById('eps')?.scrollIntoView({ behavior: 'smooth' })}>All episodes</button>
              <a className="btn" href={`https://www.justwatch.com/in/search?q=${encodeURIComponent(m.name)}`} target="_blank" rel="noopener noreferrer">Where to watch</a></div>
          </div>
        </div>
      </section>
      <Rv as="section" className="story"><div><h2 className="sh">Story</h2><p className="prose">{m.summary || 'No description yet.'}</p></div></Rv>
      <FreeClips name={m.name} netName={m.net} />
      {ch && <Rv as="section"><div className="pl"><a className="pr" href={`https://www.youtube.com/${ch.handle}/videos`} target="_blank" rel="noopener noreferrer" style={{ '--bc': ch.color }}><span className="mono" aria-hidden="true">▶</span><span><b>{ch.n} on YouTube</b><small className="mut">Official channel with free clips and episodes</small></span><span className="go">Open</span></a></div></Rv>}
      <Ad slot="detailA" kind="article" />
      <Rv as="section" id="eps" className="anchor"><h2 className="sh">Episodes</h2>
        {seasons.length > 1 && <div className="seg ctabs seasons" role="tablist" aria-label="Seasons">{seasons.map(x => <button key={x} role="tab" aria-selected={cur === x} className={cur === x ? 'on' : ''} onClick={() => setSeason(x)}>Season {x}</button>)}</div>}
        {list.length ? <div className="eplist">{list.map(e => { const future = e.at && new Date(e.at) > new Date(), on = openEp === e.id;
          return (<div key={e.id} className="epwrap">
            <button className={'eprow' + (future ? ' soon' : '') + (on ? ' on' : '')} onClick={() => !future && setOpenEp(on ? null : e.id)} aria-expanded={on} disabled={future}>
              <span className="epthumb">{e.img ? <img src={e.img} alt="" loading="lazy" /> : <span className="epn">{e.n ?? '–'}</span>}{!future && <span className="epplay">{on ? '✕' : '▶'}</span>}</span>
              <span className="epi"><b>{e.n != null ? `${e.n}. ` : ''}{e.name}</b>{e.sum && <small className="mut">{e.sum.slice(0, 160)}{e.sum.length > 160 ? '…' : ''}</small>}</span>
              <span className="epw"><small className="mut">{e.date ? new Date(e.date + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBA'}</small>{future ? <Mini t={new Date(e.at).getTime()} /> : <span className="epgo">{on ? 'Close' : 'Play'}</span>}</span>
            </button>
            {on && <EpisodePanel show={m} e={e} onPlay={setPv} />}
          </div>); })}</div> : <p className="mut">No episode list available yet.</p>}
      </Rv>
      <Credit />
      {pv && <Player v={pv} onClose={() => setPv(null)} />}
    </>);
  }}</Msg>;
}
export const CARTOON_IDS = ALL_IDS;

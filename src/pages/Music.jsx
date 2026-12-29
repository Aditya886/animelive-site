import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ARTISTS, CH, GENRES, cleanTitle, createPlaylist, deletePlaylist, genre, liked, mix, moveInPlaylist, newSongs, playlists,
  removeFromPlaylist, renamePlaylist, search, shareLink, thumb, upcoming } from '../music';
import { SongActions, useMusic } from '../MusicPlayer';
import { gcal } from '../mylist';
import Ad from '../Ad';
import { useTheme, useTitle } from '../ui';

// Music: its own app-like layout (sidebar on desktop, tabs on phones). All songs play from official channels.
const useLib = () => { const [, b] = useState(0); useEffect(() => { const u = () => b(x => x + 1); addEventListener('playlists', u); addEventListener('storage', u); return () => { removeEventListener('playlists', u); removeEventListener('storage', u); }; }, []); return { pls: playlists(), likes: liked() }; };
function useAsync(fn, deps) {
  const [s, set] = useState({ loading: true });
  useEffect(() => { let ok = true; set({ loading: true }); fn().then(d => ok && set({ data: d }), e => ok && set({ error: e })); return () => { ok = false; }; }, deps); // eslint-disable-line
  return s;
}
const Skel = ({ n = 6 }) => <div className="mskel">{Array.from({ length: n }, (_, k) => <i key={k} />)}</div>;
const fmtD = d => new Date(d + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const daysTo = d => Math.ceil((new Date(d + 'T00:00:00') - new Date()) / 864e5);

// ---------- building blocks ----------
function TrackList({ songs, onRemove, onMove, numbered = true }) {
  const m = useMusic();
  if (!songs.length) return <p className="mmut">No songs here yet.</p>;
  return (<ol className="mtracks">{songs.map((s, k) => { const now = m?.cur?.id === s.id;
    return (<li key={s.id + k} className={now ? 'now' : ''}>
      <button className="mrow" onClick={() => m.play(s, songs)} aria-label={'Play ' + cleanTitle(s.t)}>
        <span className="mno">{now && m.playing ? <span className="eq" aria-hidden="true"><i /><i /><i /></span> : numbered ? k + 1 : '▶'}</span>
        <img src={thumb(s.id)} alt="" width="80" height="45" loading="lazy" decoding="async" />
        <span className="mti"><b>{cleanTitle(s.t)}</b><small>{s.ch}</small></span>
        {s.len && <span className="mlen">{s.len}</span>}
      </button>
      <span className="mrowa">
        {onMove && <><button className="ib" disabled={k === 0} onClick={() => onMove(k, k - 1)} aria-label="Move up">↑</button><button className="ib" disabled={k === songs.length - 1} onClick={() => onMove(k, k + 1)} aria-label="Move down">↓</button></>}
        {onRemove ? <button className="ib" onClick={() => onRemove(s)} aria-label="Remove from playlist">✕</button> : <SongActions song={s} />}
      </span>
    </li>); })}</ol>);
}
function SongRail({ songs }) {
  const m = useMusic();
  return (<div className="msrail">{songs.map(s => <article key={s.id} className="mcard">
    <button className="mart" onClick={() => m.play(s, songs)} aria-label={'Play ' + cleanTitle(s.t)}><img src={thumb(s.id)} alt="" width="320" height="180" loading="lazy" decoding="async" /><span className="mplayb" aria-hidden="true">▶</span></button>
    <b title={s.t}>{cleanTitle(s.t)}</b><small>{s.ch}</small><SongActions song={s} compact />
  </article>)}</div>);
}
function PlayAll({ songs, label = 'Play all' }) {
  const m = useMusic();
  return (<span className="mpa"><button className="mbtn p" disabled={!songs.length} onClick={() => m.playList(songs)}>▶ {label}</button>
    <button className="mbtn" disabled={!songs.length} onClick={() => { const l = [...songs].sort(() => Math.random() - .5); m.playList(l); }}>⤮ Shuffle</button></span>);
}
function Section({ title, to, children, songs }) {
  return (<section className="msec"><div className="msech"><h2>{title}</h2><span>{songs?.length > 0 && <PlayAll songs={songs} />}{to && <Link className="mmore" to={to}>See all</Link>}</span></div>{children}</section>);
}
function SearchBox({ initial = '', big }) {
  const [v, setV] = useState(initial), nav = useNavigate();
  useEffect(() => setV(initial), [initial]);
  return (<form className={'msearch' + (big ? ' big' : '')} role="search" onSubmit={e => { e.preventDefault(); if (v.trim()) nav('/music/search?q=' + encodeURIComponent(v.trim())); }}>
    <span aria-hidden="true">⌕</span><input value={v} onChange={e => setV(e.target.value)} placeholder="Search any song, artist or movie" aria-label="Search songs" enterKeyHint="search" />
    {v && <button type="submit" className="mbtn p sm">Search</button>}
  </form>);
}
const Avatar = ({ n, color }) => <span className="mav" style={{ '--c': color }} aria-hidden="true">{n.replace(/^The /, '')[0]}</span>;

// ---------- pages ----------
function MusicHome() {
  useTheme('#1ed7a0');
  const fresh = useAsync(() => newSongs(['tseries', 'sonyindia', 'zeemusic', 'speed', 'dmf', 'aditya', 'saregama', 'tips', 'karanaujla', 'weeknd'], 24), []);
  const punjabi = useAsync(() => newSongs(GENRES[1].feeds, 16), []);
  const global = useAsync(() => newSongs(GENRES[6].feeds, 16), []);
  const up = useAsync(() => upcoming(), []);
  return (<>
    <header className="mhero"><p className="mkick">Free · Official · No sign-up</p><h1>Listen to songs online free</h1><p className="mmut">New Hindi, Punjabi, Tamil, Telugu, Bhojpuri and English songs from official labels and artists. Make your own playlists and play them one after another.</p><SearchBox big /></header>
    <div className="mgen">{GENRES.map(g => <Link key={g.k} to={'/music/' + g.k} className="mtile" style={{ '--g1': g.g[0], '--g2': g.g[1] }}><b>{g.n}</b><small>{g.h}</small></Link>)}</div>
    <Section title="New releases" songs={fresh.data}>{fresh.loading ? <Skel /> : <SongRail songs={fresh.data || []} />}</Section>
    <Section title="Latest Punjabi songs" to="/music/punjabi" songs={punjabi.data}>{punjabi.loading ? <Skel /> : <SongRail songs={punjabi.data || []} />}</Section>
    <Section title="Popular artists"><div className="martists">{Object.entries(ARTISTS).map(([k, a]) => <Link key={k} to={'/music/artist/' + k} className="martist"><Avatar n={a.n} color={a.color} /><span>{a.n}</span></Link>)}</div></Section>
    <Section title="Top English songs" to="/music/global" songs={global.data}>{global.loading ? <Skel /> : <SongRail songs={global.data || []} />}</Section>
    <Section title="Coming soon" to="/music/upcoming">{up.loading ? <Skel n={4} /> : <UpcomingGrid items={[...(up.data?.films || []).slice(0, 4).map(f => ({ ...f, t: f.film, sub: 'Bollywood film songs' })), ...(up.data?.albums || []).slice(0, 4).map(a => ({ ...a, t: a.album, sub: a.artist }))].sort((a, b) => a.date.localeCompare(b.date))} />}</Section>
    <Ad slot="browse" />
  </>);
}

function MusicGenre() {
  const { g: gk } = useParams(), g = genre(gk), [mood, setMood] = useState(null);
  useTheme(g?.g[0] || '#1ed7a0');
  const fresh = useAsync(() => g ? newSongs(g.feeds, 40) : Promise.resolve([]), [gk]);
  const mixed = useAsync(() => mood ? mix(mood[1]) : Promise.resolve(null), [mood]);
  useEffect(() => setMood(null), [gk]);
  if (!g) return <Navigate to="/music" replace />;
  return (<>
    <header className="mghead" style={{ '--g1': g.g[0], '--g2': g.g[1] }}><p className="mkick">{g.n}</p><h1>{g.h}</h1><p>Newest official songs from {g.feeds.slice(0, 4).map(k => CH[k].n).join(', ')} and more.</p><PlayAll songs={fresh.data || []} /></header>
    <div className="mmoods" role="tablist" aria-label="Mixes">{g.moods.map(md => <button key={md[0]} role="tab" aria-selected={mood?.[0] === md[0]} className={mood?.[0] === md[0] ? 'on' : ''} onClick={() => setMood(mood?.[0] === md[0] ? null : md)}>{md[0]}</button>)}</div>
    {mood && <Section title={mood[0]} songs={mixed.data || []}>{mixed.loading ? <Skel n={5} /> : mixed.error || !mixed.data?.length ? <p className="mmut">This mix could not load right now. Try again in a minute.</p> : <TrackList songs={mixed.data} />}</Section>}
    <Section title="Latest songs">{fresh.loading ? <Skel n={8} /> : <TrackList songs={fresh.data || []} />}</Section>
    <Ad slot="browse" />
  </>);
}

function MusicArtist() {
  const { a } = useParams(), ar = CH[a];
  useTheme(ar?.color || '#1ed7a0');
  const songs = useAsync(async () => { if (!ar) return []; const [n, s] = await Promise.all([newSongs([a], 20), search(ar.n).catch(() => [])]); const seen = new Set(); return [...s, ...n].filter(x => !seen.has(x.id) && seen.add(x.id)); }, [a]);
  if (!ar) return <Navigate to="/music" replace />;
  return (<>
    <header className="mghead art" style={{ '--g1': ar.color, '--g2': '#111' }}><Avatar n={ar.n} color={ar.color} /><div><p className="mkick">{ARTISTS[a] ? 'Artist' : 'Label'} · Official channel</p><h1>{ar.n} songs</h1><PlayAll songs={songs.data || []} /></div></header>
    <Section title="Popular and latest">{songs.loading ? <Skel n={8} /> : <TrackList songs={songs.data || []} />}</Section>
    <p className="mnote">Songs play from the official YouTube channel of {ar.n} and its labels. <a href={`https://www.youtube.com/channel/${ar.id}`} target="_blank" rel="noopener noreferrer">Open channel on YouTube</a></p>
  </>);
}

const SUGGEST = ['Arijit Singh', 'Karan Aujla', 'Kesariya', 'Hanuman Chalisa', 'Taylor Swift', 'Diljit Dosanjh', 'Anirudh', 'Pawan Singh', '90s romantic'];
function MusicSearch() {
  const [sp] = useSearchParams(), q = sp.get('q') || '';
  const r = useAsync(() => q ? search(q) : Promise.resolve(null), [q]);
  return (<>
    <header className="mhero sm"><h1>{q ? <>Results for “{q}”</> : 'Search any song'}</h1><SearchBox initial={q} big /></header>
    {!q ? <div className="mchips">{SUGGEST.map(s => <Link key={s} to={'/music/search?q=' + encodeURIComponent(s)}>{s}</Link>)}</div>
      : r.loading ? <Skel n={8} /> : r.error ? <p className="mmut">Search is not available right now. Please try again in a minute.</p>
        : <Section title="Official songs" songs={r.data}>{r.data.length ? <TrackList songs={r.data} /> : <p className="mmut">No official songs found for “{q}”. Try the song name with the singer or movie.</p>}</Section>}
    <p className="mnote">Only official uploads appear here: record labels, artists and YouTube's own “Topic” channels. Fan re-uploads and edited versions are left out.</p>
  </>);
}

function UpcomingGrid({ items }) {
  if (!items.length) return <p className="mmut">No upcoming releases listed right now.</p>;
  return (<div className="mup">{items.map((x, k) => { const d = daysTo(x.date);
    return (<article key={k} className="mupc">
      <span className="mudate"><b>{new Date(x.date + 'T00:00:00').getDate()}</b><small>{new Date(x.date + 'T00:00:00').toLocaleDateString(undefined, { month: 'short' })}</small></span>
      <span className="mupi"><b>{x.t}</b><small>{x.sub}</small><small className="mmut">{fmtD(x.date)} · {d <= 0 ? 'Out now' : d === 1 ? 'Tomorrow' : `in ${d} days`}</small></span>
      <span className="mupa">
        <a className="ib" href={gcal({ title: `${x.t} – release`, start: x.date + 'T10:00:00', url: 'https://animelive.cc/music/upcoming' })} target="_blank" rel="noopener noreferrer" title="Add to Google Calendar" aria-label="Add to calendar">🗓</a>
        <Link className="ib" to={'/music/search?q=' + encodeURIComponent(x.kind === 'film' ? x.t + ' songs' : `${x.sub} ${x.t}`)} title="Find songs" aria-label="Find songs">⌕</Link>
      </span>
    </article>); })}</div>);
}
function MusicUpcoming() {
  const up = useAsync(() => upcoming(), []), [tab, setTab] = useState('films');
  return (<>
    <header className="mhero sm"><p className="mkick">Coming soon</p><h1>Upcoming albums & new movie songs</h1><p className="mmut">Upcoming Bollywood movies (their songs usually arrive weeks before release) and new albums from artists around the world. Add any release to your calendar.</p></header>
    <div className="mmoods" role="tablist"><button role="tab" aria-selected={tab === 'films'} className={tab === 'films' ? 'on' : ''} onClick={() => setTab('films')}>Bollywood movie songs</button><button role="tab" aria-selected={tab === 'albums'} className={tab === 'albums' ? 'on' : ''} onClick={() => setTab('albums')}>Albums</button></div>
    {up.loading ? <Skel n={6} /> : up.error ? <p className="mmut">Could not load upcoming releases right now.</p>
      : <UpcomingGrid items={tab === 'films' ? (up.data.films || []).map(f => ({ ...f, t: f.film, sub: f.cast || f.studio })) : (up.data.albums || []).map(a => ({ ...a, t: a.album, sub: a.artist + (a.label ? ' · ' + a.label : '') }))} />}
    <p className="mnote">Release lists come from Wikipedia and can change. Dates are shown in your local calendar.</p>
  </>);
}

function MusicLibrary() {
  const { pls, likes } = useLib(), [name, setName] = useState(''), nav = useNavigate();
  return (<>
    <header className="mhero sm"><h1>Your playlists</h1><p className="mmut">Saved on this device, no account needed. Share any playlist with a link.</p>
      <form className="mnew" onSubmit={e => { e.preventDefault(); const p = createPlaylist(name.trim() || 'My playlist'); setName(''); nav('/music/playlist/' + p.id); }}><input value={name} onChange={e => setName(e.target.value)} placeholder="New playlist name" maxLength={60} aria-label="New playlist name" /><button className="mbtn p">＋ Create playlist</button></form></header>
    <div className="mpls">
      <Link to="/music/playlist/liked" className="mpl liked"><span className="mplart">♥</span><b>Liked songs</b><small>{likes.length} songs</small></Link>
      {pls.map(p => <Link key={p.id} to={'/music/playlist/' + p.id} className="mpl"><span className="mplart">{p.items[0] ? <img src={thumb(p.items[0].id)} alt="" width="320" height="180" loading="lazy" /> : '♫'}</span><b>{p.name}</b><small>{p.items.length} songs</small></Link>)}
    </div>
    {!pls.length && <p className="mmut">Tap ＋ on any song to add it to a playlist.</p>}
  </>);
}
function MusicPlaylist() {
  const { id } = useParams(), { pls, likes } = useLib(), nav = useNavigate(), [copied, setCopied] = useState(false), [edit, setEdit] = useState(false);
  const isLiked = id === 'liked', p = isLiked ? { id, name: 'Liked songs', items: likes } : pls.find(x => x.id === id);
  if (!p) return <><p className="mmut">This playlist was not found on this device.</p><Link className="mbtn" to="/music/playlists">Your playlists</Link></>;
  const share = async () => { const url = shareLink(p); try { if (navigator.share) await navigator.share({ title: p.name, url }); else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } } catch { /* cancelled */ } };
  return (<>
    <header className="mghead" style={{ '--g1': isLiked ? '#e91e63' : '#1ed7a0', '--g2': '#123' }}>
      <p className="mkick">Playlist · {p.items.length} songs</p>
      {edit && !isLiked ? <form onSubmit={e => { e.preventDefault(); renamePlaylist(p.id, e.currentTarget.n.value.trim()); setEdit(false); }}><input name="n" defaultValue={p.name} maxLength={60} autoFocus aria-label="Playlist name" className="mren" /><button className="mbtn sm">Save</button></form> : <h1>{p.name}</h1>}
      <span className="mpa"><PlayAll songs={p.items} />{p.items.length > 0 && <button className="mbtn" onClick={share}>{copied ? '✓ Link copied' : '↗ Share'}</button>}
        {!isLiked && <><button className="mbtn" onClick={() => setEdit(!edit)}>✎ Rename</button><button className="mbtn" onClick={() => { if (confirm(`Delete “${p.name}”?`)) { deletePlaylist(p.id); nav('/music/playlists'); } }}>🗑 Delete</button></>}</span>
    </header>
    <TrackList songs={p.items} onRemove={isLiked ? null : s => removeFromPlaylist(p.id, s.id)} onMove={isLiked ? null : (a, b) => moveInPlaylist(p.id, a, b)} />
    {isLiked && p.items.length > 0 && <p className="mnote">Tap ♥ on a song again to remove it from Liked songs.</p>}
  </>);
}
function MusicShared() {
  const [sp] = useSearchParams(), name = (sp.get('n') || 'Shared playlist').slice(0, 60), ids = (sp.get('s') || '').split('.').filter(x => /^[\w-]{11}$/.test(x)).slice(0, 150);
  const nav = useNavigate();
  const r = useAsync(async () => {
    const out = [];
    for (let k = 0; k < ids.length; k += 50) { try { const res = await fetch('/api/ytmusic?ids=' + ids.slice(k, k + 50).join(',')); if (res.ok && (res.headers.get('content-type') || '').includes('json')) out.push(...await res.json()); } catch { /* skip */ } }
    const got = new Map(out.map(s => [s.id, s]));
    return ids.map((id, k) => got.get(id) || { id, t: `Song ${k + 1}`, ch: '' });
  }, [sp.get('s')]);
  return (<>
    <header className="mghead" style={{ '--g1': '#00c2ff', '--g2': '#123' }}><p className="mkick">Shared playlist · {ids.length} songs</p><h1>{name}</h1>
      <span className="mpa"><PlayAll songs={r.data || []} />{r.data && <button className="mbtn" onClick={() => { const p = createPlaylist(name, r.data); nav('/music/playlist/' + p.id); }}>＋ Save to my playlists</button>}</span></header>
    {r.loading ? <Skel n={8} /> : <TrackList songs={r.data || []} />}
  </>);
}

const TITLES = { '/music/search': 'Search songs', '/music/playlists': 'Your playlists' };
export default function Music() {
  const { pls, likes } = useLib(), sp = useParams()['*'] || '';
  const path = '/music' + (sp ? '/' + sp.split('/')[0] : '');
  useTitle(TITLES[path] ? `${TITLES[path]} | AnimeLive Music` : 'Listen to Songs Online Free | AnimeLive Music', 'Listen to new Hindi, Punjabi, Tamil, Telugu, Bhojpuri and English songs free from official labels and artists. Make playlists, no sign-up.');
  const side = useMemo(() => pls.slice(0, 12), [pls]);
  return (<div className="mus">
    <aside className="mside" aria-label="Music menu">
      <Link to="/music" className="mlogo"><span aria-hidden="true">♫</span> Music</Link>
      <nav>
        <NavLink to="/music" end>Home</NavLink><NavLink to="/music/search">Search</NavLink><NavLink to="/music/upcoming">Upcoming</NavLink>
        <p className="mgrp">Genres</p>{GENRES.map(g => <NavLink key={g.k} to={'/music/' + g.k}>{g.n}</NavLink>)}
        <p className="mgrp">Your library</p><NavLink to="/music/playlists" end>Your playlists</NavLink><NavLink to="/music/playlist/liked">♥ Liked songs <small>{likes.length || ''}</small></NavLink>
        {side.map(p => <NavLink key={p.id} to={'/music/playlist/' + p.id}>{p.name}</NavLink>)}
      </nav>
    </aside>
    <nav className="mtabs" aria-label="Music sections"><NavLink to="/music" end>Home</NavLink><NavLink to="/music/search">Search</NavLink><NavLink to="/music/upcoming">Upcoming</NavLink><NavLink to="/music/playlists">Library</NavLink></nav>
    <div className="mmain">
      <Routes>
        <Route index element={<MusicHome />} />
        <Route path="search" element={<MusicSearch />} />
        <Route path="upcoming" element={<MusicUpcoming />} />
        <Route path="playlists" element={<MusicLibrary />} />
        <Route path="playlist/:id" element={<MusicPlaylist />} />
        <Route path="shared" element={<MusicShared />} />
        <Route path="artist/:a" element={<MusicArtist />} />
        <Route path=":g" element={<MusicGenre />} />
      </Routes>
    </div>
  </div>);
}

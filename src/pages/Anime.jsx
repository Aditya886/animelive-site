import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import { MF, name, plain } from '../api';
import { AMAZON_DOMAIN, AMAZON_TAG } from '../config';
import { titleStyle } from '../titleStyle';
import Ad from '../Ad';
import Watch from '../Watch';
import Read from '../Read';
import { KIND, mpath } from '../manga';
import { Card, Count, Logo, Msg, Poster, Ring, Rv, Tilt, useGql, useScramble, useTheme, useTitle, Fav } from '../ui';

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const nice = s => cap(String(s).replace(/_/g, ' ').toLowerCase());
const fmtN = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n);
const fmtD = d => !d?.year ? null : d.month && d.day ? new Date(d.year, d.month - 1, d.day).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' }) : String(d.year);

export function Backdrop({ img }) {
  return createPortal(
    <div className="dback" aria-hidden="true"><div className="dimg" style={{ backgroundImage: `url(${img})` }} /><div className="dtint" /><div className="dgrid" /></div>,
    document.body);
}

function Trailer({ id, onClose }) {
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return (<div className="modal" role="dialog" aria-label="Trailer" onClick={onClose}>
    <div onClick={e => e.stopPropagation()}><iframe title="Trailer" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>
    <button className="btn x" onClick={onClose}>Close</button>
  </div>);
}

export function Title({ t, ts, jp }) {
  const shown = useScramble(t);
  return (<div className="tw">
    <h1 className={`ttl m-${ts.mood}${ts.caps ? ' caps' : ''}`} data-t={t} style={{ fontFamily: `'${ts.font}', Unbounded, sans-serif`, '--fs': ts.size + 'rem' }}>
      <span className="sr">{t}</span><span aria-hidden="true">{shown}</span>
    </h1>
    {jp && <p className={'jp ' + ts.jp} lang="ja">{jp}</p>}
  </div>);
}

const Segs = ({ v, n = 20 }) => <span className="segs">{[...Array(n)].map((_, i) => <i key={i} className={i < Math.round(Math.min(1, v) * n) ? 'on' : ''} style={{ '--i': i }} />)}</span>;
const Gauge = ({ label, value, v }) => <div className="gg"><div><span className="mut">{label}</span><b>{value}</b></div><Segs v={v} /></div>;

const SECTIONS = { anime: [['story', 'Story'], ['watch', 'Where to watch'], ['cast', 'Characters'], ['more', 'More like this']], manga: [['story', 'Story'], ['watch', 'Where to read'], ['cast', 'Characters'], ['more', 'More like this']] };

export function Detail({ m, kind = 'anime' }) {
  const isM = kind === 'manga', SEC = SECTIONS[kind].filter(([id]) => id !== 'cast' || m.characters?.nodes.length).filter(([id]) => id !== 'more' || m.recommendations?.nodes.length);
  const [tr, setTr] = useState(false), [act, setAct] = useState('story');
  const t = name(m), n = m.nextAiringEpisode;
  const ts = useMemo(() => titleStyle(m.genres, m.id, t), [m.id]); // eslint-disable-line
  useEffect(() => { ts.load?.(); }, [ts]);
  useEffect(() => {
    const els = SEC.map(([id]) => document.getElementById(id)).filter(Boolean);
    const o = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setAct(e.target.id)), { rootMargin: '-35% 0px -60% 0px' });
    els.forEach(e => o.observe(e)); return () => o.disconnect();
  }, [m.id]);
  const recs = (m.recommendations?.nodes || []).map(x => x.mediaRecommendation).filter(Boolean);
  const tags = (m.tags || []).filter(x => !x.isMediaSpoiler).slice(0, 8);
  const aired = [fmtD(m.startDate), fmtD(m.endDate) || (m.status === 'RELEASING' ? 'ongoing' : null)].filter(Boolean).join(' to ');
  const rel = (m.relations?.edges || []).filter(e => e.node);
  const link = (type, fmt) => { const c = rel.filter(e => /SOURCE|ADAPTATION/.test(e.relationType) && e.node.type === type); return (c.find(e => e.node.format === fmt) || c[0])?.node; };
  const src = !isM && link('MANGA', 'MANGA'), adapt = isM && link('ANIME', 'TV');
  const staff = (m.staff?.edges || []).filter(e => /story|art/i.test(e.role)).map(e => e.node.name.full).filter((v, i, a) => a.indexOf(v) === i).join(', ');
  const specs = isM ? [['Type', KIND[m.countryOfOrigin] || 'Manga'], ['Format', m.format && nice(m.format)], ['Status', m.status && nice(m.status)], ['Chapters', m.chapters], ['Volumes', m.volumes], ['Author', staff], ['Published', aired]].filter(([, v]) => v) : [['Format', m.format && m.format.replace(/_/g, ' ')], ['Status', m.status && nice(m.status)], ['Episodes', m.episodes], ['Length', m.duration && m.duration + ' min'],
    ['Season', m.season && `${nice(m.season)} ${m.seasonYear || ''}`], ['Studio', m.studios.nodes[0]?.name], ['Source', m.source && nice(m.source)], ['Aired', aired]].filter(([, v]) => v);
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  return (<>
    <Backdrop img={m.coverImage.large} />
    <section className="dh">
      <div className="dbanner brk">
        <div className={'dbimg' + (m.bannerImage ? '' : ' nob')} style={{ backgroundImage: `url(${m.bannerImage || m.coverImage.large})` }} />
        <i className="scan" />
      </div>
      <div className="dmain">
        <div className="holow brk"><Poster className="hp" src={m.coverImage.extraLarge} alt={`Cover of ${t}`} /></div>
        <div className="dinfo">
          <div className="chips">{(m.genres || []).map(g => <span key={g}>{g}</span>)}</div>
          {isM ? <Title t={t} ts={ts} jp={m.title.native} /> : <Logo m={m} className="dl" fallback={<Title t={t} ts={ts} jp={m.title.native} />} />}
          <dl className="specs">{specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {n && <div className="next"><span>Episode {n.episode} airs in</span><Count t={n.airingAt * 1000} /></div>}
          <div className="dcta">
            <Fav big item={{ key: (isM ? 'manga:' : 'anime:') + (m.kitsu ? 'k' : '') + m.id, k: isM ? 'manga' : 'anime', t, img: m.coverImage.large, to: isM ? mpath(m) : `/anime/${m.id}`, aid: !isM && !m.kitsu ? m.id : undefined }} />
            {m.trailer?.site === 'youtube' && <button className="btn p" onClick={() => setTr(true)}>Watch trailer</button>}
            <button className={'btn' + (isM ? ' p' : '')} onClick={() => go('watch')}>{isM ? 'Where to read' : 'Where to watch'}</button>
            {!isM && src && <Link className="btn" to={mpath(src)}>Read the manga</Link>}
            {isM && adapt && <Link className="btn" to={`/anime/${adapt.id}`}>Watch the anime</Link>}
            {AMAZON_TAG && !isM && <a className="btn" target="_blank" rel="sponsored noopener noreferrer" href={`https://${AMAZON_DOMAIN}/s?k=${encodeURIComponent(t + ' anime')}&tag=${encodeURIComponent(AMAZON_TAG)}`}>Shop merch</a>}
          </div>
          {AMAZON_TAG && !isM && <span className="note">Affiliate link: we may earn a commission at no extra cost to you.</span>}
        </div>
      </div>
    </section>
    {tr && <Trailer id={m.trailer.id} onClose={() => setTr(false)} />}

    <nav className="mini" aria-label="On this page">{SEC.map(([id, l]) => <button key={id} className={act === id ? 'on' : ''} onClick={() => go(id)}>{l}</button>)}</nav>

    <Rv as="section" id="story" className="story">
      <div><h2 className="sh">Story</h2><p className="prose">{plain(m.description)}</p>
        {tags.length > 0 && <div className="tags">{tags.map(x => <span key={x.name} style={{ '--r': x.rank }}>{x.name}</span>)}</div>}
      </div>
      <aside className="stats brk" aria-label="Stats">
        {m.averageScore ? <div className="sc"><Ring v={m.averageScore} /><span className="mut">Community score</span></div> : null}
        {m.popularity ? <Gauge label="Popularity" value={fmtN(m.popularity) + ' fans'} v={Math.log10(m.popularity) / 6} /> : null}
        {m.favourites ? <Gauge label="Favourited" value={fmtN(m.favourites)} v={Math.log10(m.favourites) / 5} /> : null}
      </aside>
    </Rv>

    <div id="watch" className="anchor">{isM ? <Read t={t} links={m.externalLinks} country={m.countryOfOrigin} /> : <Watch t={t} alt={m.title.romaji} links={m.externalLinks} />}</div>
    <Ad slot="detailA" kind="article" />

    {m.characters?.nodes.length > 0 && <Rv as="section" id="cast"><h2 className="sh">Characters</h2>
      <div className="rail cast">{m.characters.nodes.map(c => (
        <Tilt key={c.id} className="char"><span className="hexw"><span className="hex"><img loading="lazy" src={c.image.large} alt="" /></span></span><b>{c.name.full}</b></Tilt>))}</div></Rv>}

    <Ad slot="detailB" />

    {recs.length > 0 && <Rv as="section" id="more"><h2 className="sh">More like this</h2><div className="grid">{recs.map(x => <Card key={x.id} m={x} to={isM ? mpath(x) : undefined} />)}</div></Rv>}
  </>);
}

export default function Anime() {
  const { id } = useParams();
  const s = useGql(`query($id:Int){Media(id:$id,type:ANIME){${MF} title{native} description bannerImage coverImage{extraLarge} genres episodes status format season seasonYear isAdult duration source popularity favourites startDate{year month day} endDate{year month day} tags{name rank isMediaSpoiler} studios(isMain:true){nodes{name}} trailer{id site} nextAiringEpisode{episode airingAt} externalLinks{site url type} relations{edges{relationType node{id type format}}} characters(perPage:10,sort:[ROLE,FAVOURITES_DESC]){nodes{id name{full} image{large}}} recommendations(perPage:6,sort:RATING_DESC){nodes{mediaRecommendation{${MF}}}}}}`, { id: +id }, [id]);
  const m = s.data?.Media;
  useTheme(m?.coverImage.color);
  useTitle(m ? `${name(m)} – release info & where to watch | AnimeLive` : 'Anime | AnimeLive', m && plain(m.description).slice(0, 155));
  return <Msg s={s}>{() => m.isAdult ? <p>This title is not available on this site.</p> : <Detail key={m.id} m={m} />}</Msg>;
}

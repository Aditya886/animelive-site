import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ls } from '../api';
import { LANGS, PC, coverUrl, episodes, pageUrl, pickLang } from '../comics';
import Ad from '../Ad';
import { Msg, Rv, useTheme, useTitle } from '../ui';

function useEpisodes() {
  const [s, set] = useState({ loading: true });
  useEffect(() => { let ok = true; episodes().then(d => ok && set({ data: d }), e => ok && set({ error: e })); return () => { ok = false; }; }, []);
  return s;
}
function useLang() {
  const [l, setL] = useState(() => ls('pclang') || 'en');
  return [l, v => { setL(v); ls('pclang', v); }];
}
const LangPick = ({ lang, set }) => (
  <label className="mut">Language <select value={lang} onChange={e => set(e.target.value)}>{LANGS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
);
export const Credit = () => (
  <p className="note credit">Pepper&amp;Carrot by <a href="https://www.davidrevoy.com" rel="noopener noreferrer">David Revoy</a> and contributors, <a href={PC} rel="noopener noreferrer">www.peppercarrot.com</a>, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer license">CC BY 4.0</a>. Shown unmodified. Not affiliated with AnimeLive. If you enjoy it, consider <a href={PC + '/en/support/index.html'} rel="noopener noreferrer">supporting the artist</a>.</p>
);

// Cover with fallbacks: textless cover -> English cover -> plain title card.
function Cover({ e }) {
  const [i, setI] = useState(0), srcs = [coverUrl(e), pageUrl(e, 0, 'en')];
  return i < srcs.length ? <img loading="lazy" src={srcs[i]} alt="" onError={() => setI(i + 1)} /> : <div className="nocov">Episode {e.n}</div>;
}

export function PepperList() {
  useTheme('#e8a33d');
  useTitle('Pepper&Carrot – Read the Fantasy Webcomic Free | AnimeLive', 'Read the Pepper&Carrot fantasy webcomic free on AnimeLive, page by page, in English, Hindi, Japanese and more.');
  const s = useEpisodes(), [lang, setLang] = useLang();
  return (<>
    <section className="mhead">
      <div><Link className="kick back" to="/read">‹ Free comics</Link><h1 className="gt">Pepper&amp;Carrot</h1>
        <p className="mut">A young witch, her cat and a world of potions and magic. A complete, free fantasy webcomic you can read right here, one episode at a time.</p></div>
      <LangPick lang={lang} set={setLang} />
    </section>
    <Msg s={s}>{() => <>
      <div className="epgrid">{s.data.list.map(e => (
        <Link key={e.name} className="ep" to={`/read/pc/${e.n}`}>
          <Cover e={e} />
          <div><span className="kick">Episode {e.n}</span><b>{e.title}</b><small className="mut">{e.pages} pages{pickLang(e, lang) !== lang ? ' · English' : ''}</small></div>
        </Link>))}</div>
      {s.data.src === 'snapshot' && <p className="note">Episode list loaded from our saved copy. Newest episodes may be missing; see them on <a href={PC} rel="noopener noreferrer">peppercarrot.com</a>.</p>}
    </>}</Msg>
    <Ad slot="browse" />
    <Rv><h2 className="sh">About this comic</h2><p className="prose">Pepper&amp;Carrot is an independent webcomic drawn by French artist David Revoy and translated by volunteers into dozens of languages. It is released under a Creative Commons licence, which allows sites like ours to share it freely as long as the artist is credited.</p><Credit /></Rv>
  </>);
}

// One page image with fallbacks: chosen resolution -> low-res -> English -> link to the original.
function Page({ e, p, lang, hd }) {
  const srcs = [...new Set([pageUrl(e, p, lang, hd ? 'hi-res' : 'low-res'), pageUrl(e, p, lang), pageUrl(e, p, 'en')])];
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [lang, hd]);
  if (i >= srcs.length) return <div className="pgfail">This page could not load. <a href={`${PC}/en/webcomic/${e.name}.html`} rel="noopener noreferrer">Read it on peppercarrot.com</a></div>;
  return <img className="pg" loading={p < 2 ? 'eager' : 'lazy'} src={srcs[i]} alt={`${e.title}, page ${p}`} onError={() => setI(i + 1)} />;
}

export function PepperReader() {
  const { n } = useParams(), nav = useNavigate(), s = useEpisodes(), [lang, setLang] = useLang(), [hd, setHd] = useState(false);
  const list = s.data?.list || [], idx = list.findIndex(e => e.n === +n), e = list[idx];
  useTheme('#e8a33d');
  useTitle(e ? `Pepper&Carrot Episode ${e.n}: ${e.title} – Read Free | AnimeLive` : 'Pepper&Carrot | AnimeLive', e && `Read Pepper&Carrot episode ${e.n}, “${e.title}”, free online on AnimeLive.`);
  useEffect(() => {
    const k = ev => { if (ev.target.tagName === 'SELECT') return; if (ev.key === 'ArrowRight' && list[idx + 1]) nav(`/read/pc/${list[idx + 1].n}`); if (ev.key === 'ArrowLeft' && list[idx - 1]) nav(`/read/pc/${list[idx - 1].n}`); };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [idx, list.length]); // eslint-disable-line
  const Nav = () => (<div className="rnav">
    {list[idx - 1] ? <Link className="btn" to={`/read/pc/${list[idx - 1].n}`}>‹ Episode {list[idx - 1].n}</Link> : <span />}
    <Link className="btn" to="/read/pc">All episodes</Link>
    {list[idx + 1] ? <Link className="btn p" to={`/read/pc/${list[idx + 1].n}`}>Episode {list[idx + 1].n} ›</Link> : <span />}
  </div>);
  return <Msg s={s}>{() => !e ? <p>Episode not found. <Link to="/read/pc">See all episodes</Link></p> : (<div className="reader" key={e.n}>
    <div className="rhead">
      <div><span className="kick">Pepper&amp;Carrot · Episode {e.n}</span><h1>{e.title}</h1></div>
      <div className="ctl"><LangPick lang={lang} set={setLang} /><label className="mut hdt"><input type="checkbox" checked={hd} onChange={x => setHd(x.target.checked)} /> HD pages</label></div>
    </div>
    {pickLang(e, lang) !== lang && <p className="note">This episode is not translated into that language yet, so it is shown in English.</p>}
    <div className="pages">{[...Array(e.pages + 1)].map((_, p) => <Page key={p} e={e} p={p} lang={pickLang(e, lang)} hd={hd} />)}</div>
    <Nav />
    <Ad slot="detailB" />
    <Credit />
  </div>)}</Msg>;
}

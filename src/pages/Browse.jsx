import { useParams, useSearchParams } from 'react-router-dom';
import { MF } from '../api';
import Ad from '../Ad';
import { Card, Msg, useGql, useTheme, useTitle } from '../ui';

export default function Browse() {
  const { g } = useParams(), [sp] = useSearchParams(), q = sp.get('q') || '';
  const title = g ? `${g} anime` : q ? `Results for “${q}”` : 'Search anime';
  useTheme();
  useTitle(`${title} | AnimeLive`, `Browse ${title} on AnimeLive: release info, ratings and where to watch in Hindi and English.`);
  const s = useGql(`query($g:String,$q:String,$o:[MediaSort]){Page(perPage:36){media(type:ANIME,genre:$g,search:$q,sort:$o,isAdult:false){${MF}}}}`, { g: g || null, q: q || null, o: [g ? 'POPULARITY_DESC' : 'SEARCH_MATCH'] }, [g, q]);
  if (!g && !q) return <h1 className="gt">Search anime</h1>;
  return (<>
    <h1 className="gt">{title}</h1>
    <Msg s={s}>{() => s.data.Page.media.length ? <><div className="grid">{s.data.Page.media.map(m => <Card key={m.id} m={m} />)}</div><Ad slot="browse" /></> : <p className="mut">Nothing found. Try another name.</p>}</Msg>
  </>);
}

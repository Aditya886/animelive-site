import { useState } from 'react';
import { MF } from '../api';
import { Card, Msg, useGql, useTheme, useTitle } from '../ui';

const T = {
  hero: { n: 'The Determined Hero', g: 'Action', color: '#ff5a3c', d: 'You charge straight at problems and never quit, even when the odds look bad. People follow you because you do what you say.' },
  mind: { n: 'The Calm Strategist', g: 'Psychological', color: '#4f8cff', d: 'You see the whole board before anyone moves. You stay cool, read people well and always have a plan B.' },
  wild: { n: 'The Chaotic Wildcard', g: 'Comedy', color: '#ffd24d', d: 'You bring the energy and the surprises. Rules are suggestions, and somehow it usually works out.' },
  heart: { n: 'The Loyal Guardian', g: 'Drama', color: '#2fd6a0', d: 'You protect the people you love and feel everything deeply. Your friends know you will always show up.' }
};
const KEYS = ['hero', 'mind', 'wild', 'heart'];
const QS = [
  ['Your ideal weekend?', ['Training for a big challenge', 'Planning something clever', 'Doing whatever comes up', 'Time with close friends']],
  ['A friend is in trouble. You…', ['Rush in immediately', 'Work out the best plan first', 'Cause a distraction', 'Stay by their side']],
  ['Your friends describe you as…', ['Fearless', 'Smart', 'Hilarious', 'Dependable']],
  ['Pick a power', ['Super strength', 'Seeing the future', 'Shape-shifting', 'An unbreakable shield']],
  ['Your biggest weakness?', ['Stubbornness', 'Overthinking', 'Impatience', 'Caring too much']],
  ['Pick a team motto', ['Never give up!', 'Think before you act.', 'Let’s have fun with it!', 'No one gets left behind.']]
];

function Result({ k, again }) {
  const r = T[k], [done, setDone] = useState(false);
  useTitle(`I got ${r.n}! Anime personality quiz | AnimeLive`);
  const s = useGql(`query($g:String){Page(perPage:6){media(type:ANIME,genre:$g,sort:POPULARITY_DESC,isAdult:false){${MF}}}}`, { g: r.g }, [k]);
  const share = async () => {
    const t = `I got “${r.n}” on the anime personality quiz!`;
    if (navigator.share) { try { await navigator.share({ title: t, url: location.href }); return; } catch {} }
    try { await navigator.clipboard.writeText(t + ' ' + location.href); setDone(true); } catch {}
  };
  return (<>
    <p className="mut">Your result</p><h1>{r.n}</h1><p className="prose">{r.d}</p>
    <p><button className="btn p" onClick={share}>{done ? 'Link copied!' : 'Share result'}</button> <button className="btn" onClick={again}>Retake quiz</button></p>
    <h2>Anime you might like</h2>
    <Msg s={s}>{() => <div className="grid">{s.data.Page.media.map(m => <Card key={m.id} m={m} />)}</div>}</Msg>
  </>);
}

export default function Quiz() {
  useTitle('Which Anime Character Type Are You? Free Personality Quiz | AnimeLive', 'Take the 1-minute anime personality quiz, find your character type and get anime recommendations that match.');
  const init = window.location.hash.match(/^#r=(\w+)$/)?.[1];
  const [res, setRes] = useState(T[init] ? init : null);
  const [i, setI] = useState(0);
  const [sc, setSc] = useState([]);
  useTheme(res ? T[res].color : undefined);
  const pick = k => {
    const n = [...sc, k];
    if (i + 1 < QS.length) { setSc(n); setI(i + 1); return; }
    const w = KEYS.reduce((a, x) => n.filter(y => y === x).length > n.filter(y => y === a).length ? x : a, KEYS[0]);
    history.replaceState(null, '', '#r=' + w); setRes(w);
  };
  const again = () => { history.replaceState(null, '', location.pathname); setRes(null); setI(0); setSc([]); };
  if (res) return <Result k={res} again={again} />;
  const [q, o] = QS[i];
  return (<>
    <h1 className="qz">Anime quiz: which character type are you?</h1><p className="mut">Question {i + 1} of {QS.length}</p><h2>{q}</h2>
    {o.map((x, k) => <button key={x} className="btn opt" onClick={() => pick(KEYS[k])}>{x}</button>)}
  </>);
}

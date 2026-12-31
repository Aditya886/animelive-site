import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTitle } from '../ui';
import { useFull } from './RaceGame';
import '../games/games.css';

const STAGE = ['Ready', 'Charging', 'Release', 'Impact', 'Fading'], COL = [['violet', 'Violet'], ['azure', 'Azure'], ['ember', 'Ember']];
export default function SpellShow() {
  useTitle('Hollow Comet | AnimeLive Games');
  const box = useRef(), host = useRef(), eng = useRef(), [scr, setScr] = useState('start'), [st, setSt] = useState(0), [col, setCol] = useState('violet'), [slow, setSlow] = useState(false), [auto, setAuto] = useState(true), [mute, setMute] = useState(false), [full, goFull] = useFull(box);
  useEffect(() => () => { eng.current?.dispose(); eng.current = null; }, []);
  const start = async () => { setScr('load'); try { if (!document.createElement('canvas').getContext('webgl2')) { setScr('nogl'); return; } const m = await import('../games/spell/engine.js'); await new Promise(r => setTimeout(r, 40)); if (!host.current) return; const g = eng.current = new m.Spell(host.current, { theme: col, low: matchMedia('(pointer:coarse)').matches }, { stage: setSt, free: () => setAuto(false) }); g.run(); if (import.meta.env.DEV) window.__spell = g; setScr('on'); setTimeout(() => eng.current?.cast(), 1200); } catch (e) { console.error(e); setScr('fail'); } };
  const g = () => eng.current;
  return (<div className="gx-page"><div className={'gx' + (full ? ' full' : '')} ref={box}>
    <div className="gx-view" ref={host} />
    {scr === 'start' && <div className="gx-cover night"><div className="gx-in"><p className="gx-kick">Interactive 3D scene</p><h1>Hollow Comet</h1><p>Watch the masked wanderer Yorune gather a star between two hands and throw it. Change the colour, slow time down and move the camera yourself.</p><button className="gx-btn big" onClick={start}>Start</button><p className="gx-small">Contains bright flashes and lightning.</p></div></div>}
    {scr === 'load' && <div className="gx-cover night"><div className="gx-in"><h2>Hollow Comet</h2><p>Building the ruins…</p></div></div>}
    {(scr === 'nogl' || scr === 'fail') && <div className="gx-cover night"><div className="gx-in"><h2>This scene couldn&apos;t start</h2><p>Your browser or device may not support WebGL 2. Try the latest Chrome, Edge, Safari or Firefox.</p></div></div>}
    {scr === 'on' && <><div className="gx-stage" role="status">{STAGE.map((s, i) => i > 0 && <span key={s} className={st === i ? 'on' : ''}>{s}</span>)}</div>
      <div className="gx-dock"><button className="gx-btn big" onClick={() => g().cast()}>Cast</button>{COL.map(([k, n]) => <button key={k} className={'gx-chip' + (col === k ? ' on' : '')} aria-pressed={col === k} onClick={() => { setCol(k); g().theme(k); }}>{n}</button>)}<button className={'gx-chip' + (slow ? ' on' : '')} aria-pressed={slow} onClick={() => { g().slow = slow ? 1 : .3; setSlow(!slow); }}>Slow motion</button><button className={'gx-chip' + (auto ? ' on' : '')} aria-pressed={auto} onClick={() => { const n = !auto; if (!n) { g().orb.f = g().U.uOrb.value.clone(); } g().auto = n; setAuto(n); }}>Film camera</button><button className={'gx-chip' + (!mute ? ' on' : '')} aria-pressed={!mute} onClick={() => { g().mute(!mute); setMute(!mute); }}>Sound</button></div></>}
    <button className="gx-full" onClick={goFull}>{full ? 'Exit full screen' : 'Full screen'}</button></div>
    <section className="gx-info"><h2>The ability</h2><p>Hollow Comet has four stages: energy is charged between the hands, released, hits the rune stone and fades away. Drag to move the camera and scroll to zoom; Film camera brings back the directed shots.</p><p>The character, symbols, effects and sounds were made for AnimeLive.</p><p><Link to="/games">All games</Link></p></section></div>);
}

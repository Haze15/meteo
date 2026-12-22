import {useEffect, useState} from 'react';
import type {Signature as Kind} from './registry';
import {useStation} from '../store';
import {Roll} from '../components/motion';

/* Composants signature : la façon dont chaque thème affiche la température actuelle. */

/* Palettes qui tournent (aéroport) : chaque caractère défile jusqu'à sa valeur */
const FLAP = ' -0123456789°CF';
function Flap({ch}: {ch: string}) {
  const [cur, setCur] = useState(ch);
  const {settings} = useStation();
  useEffect(() => {
    if (settings.reducedMotion) { setCur(ch); return; }
    let i = FLAP.indexOf(cur), end = FLAP.indexOf(ch);
    if (i < 0 || end < 0) { setCur(ch); return; }
    const id = setInterval(() => { i = (i + 1) % FLAP.length; setCur(FLAP[i]); if (i === end) clearInterval(id); }, 55);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ch]);
  return <span className="flap-c" key={cur}><span className="flap-t">{cur}</span></span>;
}

/* Afficheur 7 segments en SVG */
const SEG: Record<string, string> = {'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g', ' ': ''};
const P: Record<string, string> = {a: 'M4 2h16l-3 3H7z', b: 'M21 3v15l-3-2V6z', c: 'M21 22v15l-3-3V24z', d: 'M4 38h16l-3-3H7z', e: 'M3 22v15l3-3V24z', f: 'M3 3v15l3-2V6z', g: 'M4 20l3-2h10l3 2-3 2H7z'};
function Seven({text}: {text: string}) {
  return (
    <span className="seg" aria-hidden>
      {[...text].map((c, i) => c === ',' ? <i key={i} className="seg-dot" /> : (
        <svg key={i} viewBox="0 0 24 40" className="seg-d">
          {Object.keys(P).map(k => <path key={k} d={P[k]} className={(SEG[c] || '').includes(k) ? 'on' : 'off'} />)}
        </svg>
      ))}
    </span>
  );
}

/* Ligne de terminal qui s'écrit */
function Typed({text}: {text: string}) {
  const {settings} = useStation();
  const [n, setN] = useState(settings.reducedMotion ? text.length : 0);
  useEffect(() => {
    if (settings.reducedMotion) { setN(text.length); return; }
    setN(0);
    const id = setInterval(() => setN(x => { if (x >= text.length) { clearInterval(id); return x; } return x + 1; }), 45);
    return () => clearInterval(id);
  }, [text, settings.reducedMotion]);
  return <>{text.slice(0, n)}<span className="caret" aria-hidden>█</span></>;
}

/* Cadran à aiguille (−20 → 40 °C) */
function Dial({c, value, unit}: {c: number | null; value: string; unit: string}) {
  const a = c == null ? -120 : -120 + Math.max(0, Math.min(1, (c + 20) / 60)) * 240;
  return (
    <svg viewBox="0 0 200 130" className="dial" aria-hidden>
      <path d="M27 112 A82 82 0 1 1 173 112" className="dial-arc" />
      {Array.from({length: 13}, (_, i) => -120 + i * 20).map(r => <line key={r} x1="100" y1="26" x2="100" y2={r % 40 ? 34 : 40} transform={`rotate(${r} 100 100)`} className="dial-tick" />)}
      {[-20, 0, 20, 40].map((v, i) => <text key={v} x="100" y="54" transform={`rotate(${-120 + i * 80} 100 100)`} textAnchor="middle" className="dial-n">{v}</text>)}
      <g className="dial-needle" style={{transform: `rotate(${a}deg)`}}><path d="M100 30 L104 100 L96 100 Z" /></g>
      <circle cx="100" cy="100" r="8" className="dial-hub" />
      <text x="100" y="126" textAnchor="middle" className="dial-v">{value}{unit}</text>
    </svg>
  );
}

export function Signature({kind, value, unit}: {kind: Kind; value: string; unit: string}) {
  const {weather} = useStation();
  const c = weather?.current;
  const label = `${value} ${unit}`;
  const body = (() => {
    switch (kind) {
      case 'flap': return <span className="flap">{[...`${value}°`.padStart(4, ' ')].map((ch, i) => <Flap key={i} ch={ch} />)}</span>;
      case 'seg': return <span className="seg-wrap"><Seven text={value.padStart(3, ' ')} /><span className="seg-u">{unit}</span></span>;
      case 'term': return <span className="term">$ temp --now<br /><Typed text={`> ${value}${unit}`} /></span>;
      case 'dial': return <Dial c={c?.temperature ?? null} value={value} unit={unit} />;
      case 'ring': return <span className="ring"><svg viewBox="0 0 120 120" aria-hidden><circle cx="60" cy="60" r="54" className="ring-a" /><circle cx="60" cy="60" r="46" className="ring-b" /><circle cx="60" cy="60" r="38" className="ring-c" /></svg><b className="num"><Roll text={value} /><small>{unit}</small></b></span>;
      case 'port': return <span className="port"><span className="port-glass"><b className="num"><Roll text={value} /><small>{unit}</small></b></span></span>;
      case 'chars': return <span className="chars">{[...value, '°'].map((ch, i) => <span key={i} style={{animationDelay: `${i * .17}s`}}>{ch}</span>)}</span>;
      case 'glitch': return <span className="glitch num" data-t={`${value}°`}>{value}°</span>;
      case 'headline': return <span className="headline"><small>Édition spéciale</small><b className="num"><Roll text={value} />°</b><em>{(c?.temperature ?? 0) >= 25 ? 'Chaleur sur la ville !' : (c?.temperature ?? 0) <= 0 ? 'Le gel saisit la région !' : 'Le temps du jour'}</em></span>;
      case 'wanted': return <span className="wanted"><small>Wanted</small><b className="num"><Roll text={value} />°</b><em>Récompense : du beau temps</em></span>;
      case 'window': return <span className="window"><span className="window-bar">Température<i>×</i></span><span className="window-body"><b className="num"><Roll text={value} />{unit}</b></span></span>;
      case 'bubble': return <span className="bubble"><b className="num"><Roll text={value} />°</b></span>;
      case 'metar': {
        const w = weather?.current;
        const met = w ? `${String(Math.round(w.windDir ?? 0)).padStart(3, '0')}${String(Math.round((w.windSpeed ?? 0) / 1.852)).padStart(2, '0')}KT ${w.temperature != null ? (w.temperature < 0 ? 'M' : '') + String(Math.abs(Math.round(w.temperature))).padStart(2, '0') : '//'}/${w.dewPoint != null ? (w.dewPoint < 0 ? 'M' : '') + String(Math.abs(Math.round(w.dewPoint))).padStart(2, '0') : '//'} Q${w.pressure != null ? Math.round(w.pressure) : '////'}` : '';
        return <span className="metar"><b className="num"><Roll text={value} /><small>{unit}</small></b><code>{met}</code></span>;
      }
      default: return <span className="big num"><Roll text={value} /><small>{unit === '°C' || unit === '°F' ? '°' : unit}</small></span>;
    }
  })();
  return <div className={'sig sig-' + kind} role="img" aria-label={'Température ' + label}>{body}</div>;
}

import {AlertTriangle, Cloud, CloudDrizzle, CloudFog, CloudHail, CloudLightning, CloudRain, CloudSnow, CloudSun, Loader2, Moon, Sun, type LucideIcon} from 'lucide-react';
import type {ReactNode} from 'react';
import {codeSky, type Sky} from '../lib/codes';

/* Briques d'interface communes à tous les thèmes. Le style vient des variables CSS du thème. */

export function Card({title, icon: I, children, className = '', right, id}: {title?: string; icon?: LucideIcon; children: ReactNode; className?: string; right?: ReactNode; id?: string}) {
  return (
    <section className={'card ' + className} id={id}>
      {title && <header className="card-h"><span className="card-t">{I && <I size={16} aria-hidden />}{title}</span>{right}</header>}
      <div className="card-b">{children}</div>
    </section>
  );
}

export function Metric({label, value, unit, sub, icon: I}: {label: string; value: ReactNode; unit?: string; sub?: ReactNode; icon?: LucideIcon}) {
  const missing = value === '—';
  return (
    <div className={'metric' + (missing ? ' is-na' : '')} title={missing ? 'Donnée indisponible' : undefined}>
      <div className="metric-l">{I && <I size={14} aria-hidden />}{label}</div>
      <div className="metric-v"><span className="num">{value}</span>{!missing && unit && <small className="unit">{unit}</small>}</div>
      {sub != null && <div className="metric-s">{missing ? 'indisponible' : sub}</div>}
    </div>
  );
}

const SKY: Record<Sky, LucideIcon> = {clear: Sun, partly: CloudSun, cloudy: Cloud, fog: CloudFog, drizzle: CloudDrizzle, rain: CloudRain, snow: CloudSnow, storm: CloudLightning, hail: CloudHail};
export function WxIcon({code, day = true, size = 24, className = ''}: {code: number | null; day?: boolean; size?: number; className?: string}) {
  const s = codeSky(code);
  const I = !day && s === 'clear' ? Moon : SKY[s];
  return <I size={size} className={'wx wx-' + s + (I === Moon ? ' wx-moon ' : ' ') + className} aria-hidden strokeWidth={1.75} />;
}

export const Loading = ({text = 'Chargement des données météo…'}: {text?: string}) =>
  <div className="state state-load" role="status"><Loader2 className="spin" size={22} aria-hidden />{text}</div>;

export const ErrorBox = ({text, onRetry}: {text: string; onRetry?: () => void}) =>
  <div className="state state-err" role="alert"><AlertTriangle size={20} aria-hidden /><span>{text}</span>{onRetry && <button className="btn" onClick={onRetry}>Réessayer</button>}</div>;

export const Empty = ({text}: {text: string}) => <div className="state state-empty">{text}</div>;

/* Jauge en arc (0 → max) */
export function Gauge({value, max, label, text, unit}: {value: number | null; max: number; label: string; text: string; unit?: string}) {
  const f = value == null ? 0 : Math.max(0, Math.min(1, value / max));
  const R = 42, L = Math.PI * R;
  return (
    <figure className="gauge" aria-label={`${label} : ${text}${unit ? ' ' + unit : ''}`}>
      <svg viewBox="0 0 100 58" aria-hidden>
        <path d="M8 52 A42 42 0 0 1 92 52" className="gauge-bg" />
        <path d="M8 52 A42 42 0 0 1 92 52" className="gauge-fg" strokeDasharray={`${L * f} ${L}`} />
      </svg>
      <figcaption><b className="num">{text}</b>{unit && value != null && <small>{unit}</small>}<span>{label}</span></figcaption>
    </figure>
  );
}

/* Rose des vents : flèche vers où va le vent (direction d'origine + 180°) */
export function Compass({deg, speed, unit}: {deg: number | null; speed: string; unit: string}) {
  return (
    <figure className="compass" aria-label={deg == null ? 'Direction du vent indisponible' : `Vent de ${Math.round(deg)} degrés, ${speed} ${unit}`}>
      <svg viewBox="0 0 100 100" aria-hidden>
        <circle cx="50" cy="50" r="46" className="compass-ring" />
        {Array.from({length: 36}, (_, i) => <line key={i} x1="50" y1="6" x2="50" y2={i % 9 ? 10 : 14} transform={`rotate(${i * 10} 50 50)`} className="compass-tick" />)}
        {['N', 'E', 'S', 'O'].map((t, i) => <text key={t} x="50" y="25" transform={`rotate(${i * 90} 50 50)`} textAnchor="middle" className="compass-txt">{t}</text>)}
        {deg != null && <g className="compass-needle" style={{transform: `rotate(${deg + 180}deg)`}}>
          <path d="M50 18 L57 52 L50 46 L43 52 Z" /><path d="M50 82 L54 54 L46 54 Z" opacity=".35" />
        </g>}
      </svg>
      <figcaption><b className="num">{speed}</b><small>{unit}</small></figcaption>
    </figure>
  );
}

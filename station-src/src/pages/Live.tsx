import {Activity, ArrowDownRight, ArrowRight, ArrowUpRight, RefreshCw} from 'lucide-react';
import {useEffect, useState} from 'react';
import {TimeChart} from '../components/Chart';
import {Roll} from '../components/motion';
import {Card, Metric, WxIcon} from '../components/ui';
import {codeText} from '../lib/codes';
import {hourRows} from '../lib/rows';
import {ago} from '../lib/time';
import * as U from '../lib/units';
import {useStation} from '../store';
import type {Hour} from '../types';

/* Vue en direct : horloge, valeurs actuelles, tendances des 3 dernières heures. */

function trend(hist: Hour[], k: keyof Hour, now: number | null, step: number) {
  const past = hist.length >= 3 ? hist[hist.length - 3][k] as number | null : null;
  if (past == null || now == null) return null;
  const d = now - past;
  return {d, I: d > step ? ArrowUpRight : d < -step ? ArrowDownRight : ArrowRight};
}

export function Live() {
  const {weather: w, settings, status, refresh} = useStation();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  if (!w) return null;
  const c = w.current, u = settings.units;
  const next = w.fetchedAt + settings.refreshMin * 60000 - now.getTime();
  const rows = [...w.history.slice(-24), ...w.next24.slice(0, 6)];
  const tT = trend(w.history, 'temperature', c.temperature, .5);
  const tP = trend(w.history, 'pressure', c.pressure, 1);
  const Tr = ({t, unit, f}: {t: ReturnType<typeof trend>; unit: string; f: (v: number) => string}) => t
    ? <span className="trend"><t.I size={14} aria-hidden />{t.d > 0 ? '+' : ''}{f(t.d)} {unit} en 3 h</span> : <span className="trend">tendance indisponible</span>;
  return (
    <div className="grid-live">
      <Card className="live-clock span-2">
        <div className="clock num" aria-live="off"><Roll text={now.toLocaleTimeString('fr-FR')} /></div>
        <div className="live-now">
          <WxIcon code={c.code} day={c.isDay} size={48} />
          <div><b className="num big2">{U.temp(c.temperature, u)}{U.tempUnit(u)}</b><p>{codeText(c.code)} à {w.place.name}</p></div>
        </div>
        <p className="muted live-meta">
          <Activity size={14} aria-hidden /> Relevé {ago(w.fetchedAt)} · prochaine mise à jour dans {Math.max(0, Math.ceil(next / 60000))} min
          <button className="btn btn-s" onClick={refresh} disabled={status === 'loading'}><RefreshCw size={14} className={status === 'loading' ? 'spin' : ''} aria-hidden /> Actualiser</button>
        </p>
      </Card>
      <Card title="Température">
        <Metric label="Actuelle" value={U.temp(c.temperature, u, 1)} unit={U.tempUnit(u)} sub={<Tr t={tT} unit="°" f={v => (u.temp === 'F' ? v * 9 / 5 : v).toFixed(1)} />} />
      </Card>
      <Card title="Pression">
        <Metric label="Niveau de la mer" value={U.pressure(c.pressure, u)} unit={U.pressUnit(u)} sub={<Tr t={tP} unit={U.pressUnit(u)} f={v => (U.pressN(v, u) ?? 0).toFixed(1)} />} />
      </Card>
      <Card title="Vent">
        <Metric label="Moyen / rafales" value={`${U.wind(c.windSpeed, u)} / ${U.wind(c.windGust, u)}`} unit={U.windUnit(u)} sub={`de ${U.compass(c.windDir)}`} />
      </Card>
      <Card title="Humidité">
        <Metric label="Relative" value={U.pct(c.humidity)} unit="%" sub={`rosée ${U.temp(c.dewPoint, u)}${U.tempUnit(u)}`} />
      </Card>
      <Card title="24 dernières heures et 6 prochaines" className="span-2">
        <TimeChart data={hourRows(rows, u, true)} height={240} series={[
          {key: 'temp', name: 'Température', type: 'area', unit: U.tempUnit(u)},
          {key: 'feels', name: 'Ressenti', dash: true, unit: U.tempUnit(u), color: 'var(--c3)'},
        ]} />
      </Card>
    </div>
  );
}

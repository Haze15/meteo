import {History as HistoryI} from 'lucide-react';
import {useState} from 'react';
import {TimeChart, type Series} from '../components/Chart';
import {Card, Empty, Metric} from '../components/ui';
import {hourRows} from '../lib/rows';
import * as U from '../lib/units';
import {useStation} from '../store';
import type {Units} from '../types';

/* Historique : les 7 derniers jours, heure par heure. */
type K = 'temp' | 'rain' | 'wind' | 'press' | 'hum' | 'cloud';
const opts = (u: Units): Record<K, [string, Series[]]> => ({
  temp: ['Température', [{key: 'temp', name: 'Température', type: 'area', unit: U.tempUnit(u)}, {key: 'feels', name: 'Ressenti', dash: true, unit: U.tempUnit(u), color: 'var(--c3)'}]],
  rain: ['Pluie', [{key: 'rain', name: 'Pluie', type: 'bar', unit: U.rainUnit(u), color: 'var(--c2)'}]],
  wind: ['Vent', [{key: 'wind', name: 'Vent moyen', type: 'area', unit: U.windUnit(u)}, {key: 'gust', name: 'Rafales', unit: U.windUnit(u), color: 'var(--c4)'}]],
  press: ['Pression', [{key: 'press', name: 'Pression', unit: U.pressUnit(u)}]],
  hum: ['Humidité', [{key: 'hum', name: 'Humidité', type: 'area', unit: '%', color: 'var(--c2)'}]],
  cloud: ['Nuages', [{key: 'cloud', name: 'Couverture nuageuse', type: 'area', unit: '%', color: 'var(--c3)'}]],
});

export function History() {
  const {weather: w, settings} = useStation();
  const [k, setK] = useState<K>('temp');
  if (!w) return null;
  const u = settings.units, h = w.history;
  if (!h.length) return <Card title="Historique"><Empty text="Pas d'historique disponible pour ce lieu." /></Card>;
  const O = opts(u);
  const vals = (f: (x: typeof h[0]) => number | null) => h.map(f).filter((v): v is number => v != null);
  const T = vals(x => x.temperature), R = vals(x => x.precipitation), W = vals(x => x.windGust);
  const avg = T.length ? T.reduce((a, b) => a + b, 0) / T.length : null;
  return (
    <div className="grid-hist">
      <Card title="Résumé des 7 derniers jours" icon={HistoryI} className="span-2">
        <div className="metrics">
          <Metric label="Plus chaud" value={T.length ? U.temp(Math.max(...T), u, 1) : '—'} unit={U.tempUnit(u)} />
          <Metric label="Plus froid" value={T.length ? U.temp(Math.min(...T), u, 1) : '—'} unit={U.tempUnit(u)} />
          <Metric label="Moyenne" value={U.temp(avg, u, 1)} unit={U.tempUnit(u)} />
          <Metric label="Cumul de pluie" value={R.length ? U.rain(R.reduce((a, b) => a + b, 0), u) : '—'} unit={U.rainUnit(u)} />
          <Metric label="Heures de pluie" value={R.length ? String(R.filter(v => v >= .1).length) : '—'} unit="h" />
          <Metric label="Rafale max" value={W.length ? U.wind(Math.max(...W), u) : '—'} unit={U.windUnit(u)} />
        </div>
      </Card>
      <Card title={O[k][0]} className="span-2" right={
        <div className="seg-ctl" role="radiogroup" aria-label="Mesure">
          {(Object.keys(O) as K[]).map(x => <button key={x} role="radio" aria-checked={k === x} className={k === x ? 'on' : ''} onClick={() => setK(x)}>{O[x][0]}</button>)}
        </div>}>
        <TimeChart data={hourRows(h, u, true)} series={O[k][1]} height={300} />
        <p className="legend">Valeurs horaires du modèle Open-Meteo (réanalyse des derniers jours).</p>
      </Card>
    </div>
  );
}

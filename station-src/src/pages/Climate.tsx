import {BarChart3} from 'lucide-react';
import {TimeChart} from '../components/Chart';
import {Card, Empty, Loading, Metric} from '../components/ui';
import {dayMonth} from '../lib/time';
import * as U from '../lib/units';
import {useStation} from '../store';
import type {Day} from '../types';

/* Statistiques climatiques sur les 92 derniers jours (≈ 3 mois). */
const nums = (d: Day[], f: (x: Day) => number | null) => d.map(f).filter((v): v is number => v != null);
const mean = (a: number[]) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

export function Climate() {
  const {climate, settings, status} = useStation();
  const u = settings.units;
  if (!climate) return <Card title="Climat">{status === 'loading' ? <Loading /> : <Empty text="Statistiques indisponibles pour le moment." />}</Card>;
  const D = climate.days;
  const mx = nums(D, d => d.tMax), mn = nums(D, d => d.tMin), rain = nums(D, d => d.precipSum), sun = nums(D, d => d.sunshine), gust = nums(D, d => d.gustMax);
  const hot = D.reduce<Day | null>((a, d) => d.tMax != null && (a?.tMax == null || d.tMax > a.tMax) ? d : a, null);
  const cold = D.reduce<Day | null>((a, d) => d.tMin != null && (a?.tMin == null || d.tMin < a.tMin) ? d : a, null);
  // regroupement par mois pour les barres
  const months = new Map<string, {rain: number; max: number[]; min: number[]}>();
  D.forEach(d => {
    const k = d.date.slice(0, 7);
    const m = months.get(k) || {rain: 0, max: [], min: []};
    m.rain += d.precipSum ?? 0; if (d.tMax != null) m.max.push(d.tMax); if (d.tMin != null) m.min.push(d.tMin);
    months.set(k, m);
  });
  const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const r1 = (v: number | null) => v == null ? null : Math.round(v * 10) / 10;
  return (
    <div className="grid-hist">
      <Card title={`Bilan du ${D[0] ? dayMonth(D[0].date) : ''} au ${D.at(-1) ? dayMonth(D.at(-1)!.date) : ''}`} icon={BarChart3} className="span-2">
        <div className="metrics">
          <Metric label="Max moyen" value={U.temp(mean(mx), u, 1)} unit={U.tempUnit(u)} />
          <Metric label="Min moyen" value={U.temp(mean(mn), u, 1)} unit={U.tempUnit(u)} />
          <Metric label="Record chaud" value={U.temp(hot?.tMax ?? null, u, 1)} unit={U.tempUnit(u)} sub={hot ? dayMonth(hot.date) : ''} />
          <Metric label="Record froid" value={U.temp(cold?.tMin ?? null, u, 1)} unit={U.tempUnit(u)} sub={cold ? dayMonth(cold.date) : ''} />
          <Metric label="Cumul de pluie" value={U.rain(rain.reduce((a, b) => a + b, 0), u)} unit={U.rainUnit(u)} />
          <Metric label="Jours de pluie" value={String(rain.filter(v => v >= 1).length)} sub="≥ 1 mm" />
          <Metric label="Jours de gel" value={String(mn.filter(v => v < 0).length)} sub="min < 0 °C" />
          <Metric label="Soleil" value={sun.length ? Math.round(sun.reduce((a, b) => a + b, 0) / 3600).toString() : '—'} unit="h" />
          <Metric label="Rafale record" value={gust.length ? U.wind(Math.max(...gust), u) : '—'} unit={U.windUnit(u)} />
        </div>
      </Card>
      <Card title="Températures quotidiennes" className="span-2">
        <TimeChart height={260} data={D.map(d => ({t: dayMonth(d.date), max: r1(U.tempN(d.tMax, u)), min: r1(U.tempN(d.tMin, u))}))} series={[
          {key: 'max', name: 'Max', unit: U.tempUnit(u), color: 'var(--c4)'},
          {key: 'min', name: 'Min', unit: U.tempUnit(u), color: 'var(--c2)'},
        ]} />
      </Card>
      <Card title="Pluie par jour" className="span-1">
        <TimeChart height={220} data={D.map(d => ({t: dayMonth(d.date), r: r1(U.rainN(d.precipSum, u))}))} series={[{key: 'r', name: 'Pluie', type: 'bar', unit: U.rainUnit(u), color: 'var(--c2)'}]} />
      </Card>
      <Card title="Par mois" className="span-1">
        <TimeChart height={220} data={[...months].map(([k, m]) => ({t: MOIS[+k.slice(5) - 1], r: r1(U.rainN(m.rain, u)), max: r1(U.tempN(mean(m.max), u))}))} series={[
          {key: 'r', name: 'Pluie', type: 'bar', unit: U.rainUnit(u), color: 'var(--c2)'},
          {key: 'max', name: 'Max moyen', unit: U.tempUnit(u), axis: 'r', color: 'var(--c4)'},
        ]} />
        <p className="legend">Mois incomplets aux deux bouts de la période.</p>
      </Card>
    </div>
  );
}

import type {CSSProperties} from 'react';
import {Cloud, Compass as CompassI, Droplets, Eye, Gauge as GaugeI, Sun, Sunrise, Thermometer, Umbrella, Wind} from 'lucide-react';
import {TimeChart} from '../components/Chart';
import {Hero} from '../components/Hero';
import {Card, Compass, Gauge, Metric, WxIcon} from '../components/ui';
import {hourRows} from '../lib/rows';
import {dayShort, duration, hh, hhmm, minutesBetween} from '../lib/time';
import * as U from '../lib/units';
import {useStation} from '../store';

/* Tableau de bord : l'essentiel sur un écran. */
export function Dashboard() {
  const {weather: w, settings, air} = useStation();
  if (!w) return null;
  const c = w.current, u = settings.units, d0 = w.daily[0];
  // barre min → max de chaque jour, sur l'échelle de toute la semaine
  const lo = Math.min(...w.daily.map(d => d.tMin ?? Infinity)), hi = Math.max(...w.daily.map(d => d.tMax ?? -Infinity));
  const pos = (t: number) => hi > lo ? (t - lo) / (hi - lo) * 100 : 50;
  const day = d0?.sunrise && d0?.sunset ? minutesBetween(d0.sunrise, d0.sunset) : null;
  return (
    <div className="grid-dash">
      <Hero />
      <Card title="Mesures" icon={Thermometer} className="span-2">
        <div className="metrics">
          <Metric label="Humidité" icon={Droplets} value={U.pct(c.humidity)} unit="%" />
          <Metric label="Vent" icon={Wind} value={U.wind(c.windSpeed, u)} unit={U.windUnit(u)} sub={`${U.compass(c.windDir)} · Beaufort ${U.beaufort(c.windSpeed) ?? '—'}`} />
          <Metric label="Rafales" icon={Wind} value={U.wind(c.windGust, u)} unit={U.windUnit(u)} />
          <Metric label="Pression" icon={GaugeI} value={U.pressure(c.pressure, u)} unit={U.pressUnit(u)} />
          <Metric label="Indice UV" icon={Sun} value={U.uv(c.uv)} sub={U.uvLevel(c.uv)} />
          <Metric label="Visibilité" icon={Eye} value={U.visibility(c.visibility)} unit="km" />
          <Metric label="Point de rosée" icon={Droplets} value={U.temp(c.dewPoint, u)} unit={U.tempUnit(u)} />
          <Metric label="Nuages" icon={Cloud} value={U.pct(c.cloudCover)} unit="%" />
          <Metric label="Précipitations" icon={Umbrella} value={U.rain(c.precipitation, u)} unit={U.rainUnit(u)} sub="dernière heure" />
        </div>
      </Card>
      <Card title="Prochaines 24 heures" className="span-2">
        <div className="hours-strip" role="list">
          {w.next24.map((h, i) => (
            <div className="hour" role="listitem" key={h.time} style={{'--i': i} as CSSProperties}>
              <span>{hh(h.time)}</span>
              <WxIcon code={h.code} day={h.isDay} size={22} />
              <b className="num">{U.temp(h.temperature, u)}°</b>
              <small className="num">{h.precipProb == null ? '—' : h.precipProb + ' %'}</small>
            </div>
          ))}
        </div>
        <TimeChart data={hourRows(w.next24, u)} height={170} series={[
          {key: 'temp', name: 'Température', type: 'area', unit: U.tempUnit(u)},
          {key: 'prob', name: 'Risque de pluie', type: 'bar', unit: '%', axis: 'r', color: 'var(--c2)', opacity: .45},
        ]} />
      </Card>
      <Card title="7 jours" className="span-1">
        <ul className="days">
          {w.daily.map((d, i) => (
            <li key={d.date} style={{'--i': i} as CSSProperties}>
              <span className="days-d">{dayShort(d.date)}</span>
              <WxIcon code={d.code} size={20} />
              <span className="days-p num">{d.precipProbMax == null ? '' : d.precipProbMax + ' %'}</span>
              <i className="num days-min">{U.temp(d.tMin, u)}°</i>
              <span className="range" aria-hidden>{d.tMin != null && d.tMax != null && <span className="range-bar" style={{left: `${pos(d.tMin)}%`, width: `${Math.max(4, pos(d.tMax) - pos(d.tMin))}%`}} />}</span>
              <b className="num days-max">{U.temp(d.tMax, u)}°</b>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Vent" icon={CompassI}>
        <Compass deg={c.windDir} speed={U.wind(c.windSpeed, u)} unit={U.windUnit(u)} />
        <p className="center muted">Rafales {U.wind(c.windGust, u)} {U.windUnit(u)} · de {U.compass(c.windDir)}</p>
      </Card>
      <Card title="Soleil" icon={Sunrise}>
        <div className="sun">
          <Metric label="Lever" value={hhmm(d0?.sunrise ?? null)} />
          <Metric label="Coucher" value={hhmm(d0?.sunset ?? null)} />
          <Metric label="Durée du jour" value={duration(day)} />
          <Metric label="Ensoleillement" value={d0?.sunshine == null ? '—' : duration(d0.sunshine / 60)} />
        </div>
      </Card>
      <Card title="Qualité de l'air">
        <Gauge value={air?.aqi ?? null} max={100} label={aqiText(air?.aqi ?? null)} text={air?.aqi == null ? '—' : String(Math.round(air.aqi))} />
        <div className="metrics m2">
          <Metric label="PM2,5" value={air?.pm25 == null ? '—' : air.pm25.toFixed(0)} unit="µg/m³" />
          <Metric label="PM10" value={air?.pm10 == null ? '—' : air.pm10.toFixed(0)} unit="µg/m³" />
        </div>
      </Card>
    </div>
  );
}

export const aqiText = (v: number | null) => v == null ? 'Indice européen' : v <= 20 ? 'Très bon' : v <= 40 ? 'Bon' : v <= 60 ? 'Moyen' : v <= 80 ? 'Médiocre' : v <= 100 ? 'Mauvais' : 'Très mauvais';

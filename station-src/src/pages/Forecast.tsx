import {CalendarDays} from 'lucide-react';
import {useState} from 'react';
import {TimeChart} from '../components/Chart';
import {useGlider} from '../components/motion';
import {Card, WxIcon} from '../components/ui';
import {codeText} from '../lib/codes';
import {hourRows} from '../lib/rows';
import {dayLong, dayMonth, duration, hh, hhmm} from '../lib/time';
import * as U from '../lib/units';
import {useStation} from '../store';

/* Prévisions : 7 jours détaillés, et l'heure par heure du jour choisi. */
export function Forecast() {
  const {weather: w, settings} = useStation();
  const [sel, setSel] = useState(0);
  const [daysRef, glide] = useGlider<HTMLDivElement>(sel);
  if (!w) return null;
  const u = settings.units, d = w.daily[sel] || w.daily[0];
  const hours = w.hourly.filter(h => h.time.startsWith(d.date));
  return (
    <div className="grid-fc">
      <div className="fc-days" role="tablist" aria-label="Jours de prévision" ref={daysRef}>
        <i className="glider" style={glide} aria-hidden />
        {w.daily.map((x, i) => (
          <button key={x.date} role="tab" aria-selected={i === sel} className={'fc-day' + (i === sel ? ' on' : '')} onClick={() => setSel(i)}>
            <span>{i === 0 ? "Aujourd'hui" : dayLong(x.date)}</span>
            <small>{dayMonth(x.date)}</small>
            <WxIcon code={x.code} size={30} />
            <span className="num"><b>{U.temp(x.tMax, u)}°</b> <i>{U.temp(x.tMin, u)}°</i></span>
            <small className="num">{x.precipProbMax == null ? '—' : x.precipProbMax + ' %'}</small>
          </button>
        ))}
      </div>
      <Card key={d.date} title={`${dayLong(d.date)} ${dayMonth(d.date)} — ${codeText(d.code)}`} icon={CalendarDays} className="span-2">
        <dl className="facts">
          <div><dt>Max / min</dt><dd className="num">{U.temp(d.tMax, u)}° / {U.temp(d.tMin, u)}°</dd></div>
          <div><dt>Pluie</dt><dd className="num">{U.rain(d.precipSum, u)} {U.rainUnit(u)} · {d.precipProbMax ?? '—'} %</dd></div>
          <div><dt>Vent max</dt><dd className="num">{U.wind(d.windMax, u)} {U.windUnit(u)} {U.compass(d.windDir)}</dd></div>
          <div><dt>Rafales</dt><dd className="num">{U.wind(d.gustMax, u)} {U.windUnit(u)}</dd></div>
          <div><dt>UV max</dt><dd className="num">{U.uv(d.uvMax)} ({U.uvLevel(d.uvMax)})</dd></div>
          <div><dt>Soleil</dt><dd className="num">{hhmm(d.sunrise)} → {hhmm(d.sunset)} · {d.sunshine == null ? '—' : duration(d.sunshine / 60)}</dd></div>
        </dl>
        {hours.length ? <>
          <TimeChart data={hourRows(hours, u)} height={210} series={[
            {key: 'temp', name: 'Température', type: 'area', unit: U.tempUnit(u)},
            {key: 'rain', name: 'Pluie', type: 'bar', unit: U.rainUnit(u), axis: 'r', color: 'var(--c2)'},
          ]} />
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Heure</th><th></th><th>Temp.</th><th>Ressenti</th><th>Pluie</th><th>Vent</th><th>Rafales</th><th>Hum.</th></tr></thead>
              <tbody>
                {hours.map(h => (
                  <tr key={h.time}>
                    <td>{hh(h.time)}</td><td><WxIcon code={h.code} day={h.isDay} size={18} /></td>
                    <td className="num">{U.temp(h.temperature, u)}°</td><td className="num">{U.temp(h.feelsLike, u)}°</td>
                    <td className="num">{h.precipProb ?? '—'} % · {U.rain(h.precipitation, u)}</td>
                    <td className="num">{U.wind(h.windSpeed, u)} {U.compass(h.windDir)}</td><td className="num">{U.wind(h.windGust, u)}</td>
                    <td className="num">{U.pct(h.humidity)} %</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </> : <p className="muted">Pas de prévision horaire pour ce jour.</p>}
      </Card>
    </div>
  );
}

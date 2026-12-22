import {Cloud, Droplets, Eye, Factory, Gauge, Sun, Thermometer, Umbrella, Wind, type LucideIcon} from 'lucide-react';
import {Line, LineChart, ResponsiveContainer, YAxis} from 'recharts';
import {Card} from '../components/ui';
import {ago} from '../lib/time';
import * as U from '../lib/units';
import {useStation} from '../store';
import type {Hour} from '../types';

/* Capteurs : chaque mesure comme une voie d'acquisition, avec son état et sa courbe sur 24 h.
   Ce sont des capteurs virtuels (modèle Open-Meteo) : la page le dit clairement. */

interface S {id: string; name: string; I: LucideIcon; value: string; unit: string; k?: keyof Hour; src: string}

export function Sensors() {
  const {weather: w, air, settings, stale} = useStation();
  if (!w) return null;
  const c = w.current, u = settings.units;
  const list: S[] = [
    {id: 'T1', name: 'Thermomètre', I: Thermometer, value: U.temp(c.temperature, u, 1), unit: U.tempUnit(u), k: 'temperature', src: 'temperature_2m'},
    {id: 'H1', name: 'Hygromètre', I: Droplets, value: U.pct(c.humidity), unit: '%', k: 'humidity', src: 'relative_humidity_2m'},
    {id: 'P1', name: 'Baromètre', I: Gauge, value: U.pressure(c.pressure, u), unit: U.pressUnit(u), k: 'pressure', src: 'pressure_msl'},
    {id: 'W1', name: 'Anémomètre', I: Wind, value: U.wind(c.windSpeed, u), unit: U.windUnit(u), k: 'windSpeed', src: 'wind_speed_10m'},
    {id: 'W2', name: 'Girouette', I: Wind, value: c.windDir == null ? '—' : `${Math.round(c.windDir)}° ${U.compass(c.windDir)}`, unit: '', k: 'windDir', src: 'wind_direction_10m'},
    {id: 'R1', name: 'Pluviomètre', I: Umbrella, value: U.rain(c.precipitation, u), unit: U.rainUnit(u), k: 'precipitation', src: 'precipitation'},
    {id: 'U1', name: 'Capteur UV', I: Sun, value: U.uv(c.uv), unit: '', k: 'uv', src: 'uv_index'},
    {id: 'V1', name: 'Visibilimètre', I: Eye, value: U.visibility(c.visibility), unit: 'km', k: 'visibility', src: 'visibility'},
    {id: 'C1', name: 'Néphomètre', I: Cloud, value: U.pct(c.cloudCover), unit: '%', k: 'cloudCover', src: 'cloud_cover'},
    {id: 'A1', name: 'Particules PM2,5', I: Factory, value: air?.pm25 == null ? '—' : air.pm25.toFixed(1), unit: 'µg/m³', src: 'pm2_5'},
    {id: 'A2', name: 'Particules PM10', I: Factory, value: air?.pm10 == null ? '—' : air.pm10.toFixed(1), unit: 'µg/m³', src: 'pm10'},
    {id: 'A3', name: 'Ozone', I: Factory, value: air?.ozone == null ? '—' : air.ozone.toFixed(0), unit: 'µg/m³', src: 'ozone'},
    {id: 'A4', name: 'Dioxyde d\'azote', I: Factory, value: air?.no2 == null ? '—' : air.no2.toFixed(0), unit: 'µg/m³', src: 'nitrogen_dioxide'},
  ];
  const hist = w.history.slice(-24);
  return (
    <div className="grid-sens">
      <p className="note span-all">Capteurs virtuels : ces mesures viennent du modèle Open-Meteo au point choisi, mis à jour {ago(w.fetchedAt)}. Le lycée n'a pas de capteur physique branché ici.</p>
      {list.map(s => {
        const ok = s.value !== '—';
        const data = s.k ? hist.map(h => ({v: h[s.k!] as number | null})) : [];
        return (
          <Card key={s.id} className="sensor">
            <div className="sensor-h">
              <s.I size={18} aria-hidden /><b>{s.name}</b><code>{s.id}</code>
              <span className={'led ' + (ok ? (stale ? 'led-warn' : 'led-ok') : 'led-off')} title={ok ? (stale ? 'Dernière valeur connue' : 'En ligne') : 'Pas de donnée'} />
            </div>
            <div className="sensor-v num">{s.value}<small>{ok ? s.unit : ''}</small></div>
            {data.length > 0 && (
              <div className="spark" aria-hidden>
                <ResponsiveContainer width="100%" height={42}>
                  <LineChart data={data}><YAxis hide domain={['auto', 'auto']} /><Line dataKey="v" stroke="var(--accent)" strokeWidth={1.6} dot={false} isAnimationActive={false} connectNulls={false} /></LineChart>
                </ResponsiveContainer>
              </div>
            )}
            <small className="muted">{ok ? (stale ? 'hors ligne · dernière valeur' : 'en ligne') : 'aucune donnée'} · {s.src}</small>
          </Card>
        );
      })}
    </div>
  );
}

import L from 'leaflet';
import {useEffect, useRef, useState} from 'react';
import {MapView} from '../components/MapView';
import {Card, ErrorBox, Loading} from '../components/ui';
import * as U from '../lib/units';
import {useStation} from '../store';

/* Cartes : valeurs réelles d'Open-Meteo sur une grille de 7 × 7 points autour du lieu
   (une seule requête). Couches : température, vent, pluie, nuages, pression. */

type Layer = 'temp' | 'wind' | 'rain' | 'cloud' | 'press';
const LAYERS: [Layer, string][] = [['temp', 'Température'], ['wind', 'Vent'], ['rain', 'Pluie'], ['cloud', 'Nuages'], ['press', 'Pression']];
interface Pt {lat: number; lon: number; temp: number | null; wind: number | null; dir: number | null; rain: number | null; cloud: number | null; press: number | null}

const N = 7, STEP = .45;
const hue = (f: number) => `hsl(${(1 - Math.max(0, Math.min(1, f))) * 240} 85% 52%)`;
const COLOR: Record<Layer, (p: Pt) => string> = {
  temp: p => hue(((p.temp ?? 0) + 10) / 45),
  wind: p => hue((p.wind ?? 0) / 80),
  rain: p => (p.rain ?? 0) <= 0 ? 'transparent' : `rgba(40,110,255,${Math.min(.9, .25 + (p.rain ?? 0) / 6)})`,
  cloud: p => `rgba(200,205,215,${((p.cloud ?? 0) / 100) * .85})`,
  press: p => hue(((p.press ?? 1013) - 985) / 50),
};

export function Maps() {
  const {settings} = useStation();
  const {place, units: u} = settings;
  const [pts, setPts] = useState<Pt[]>([]);
  const [layer, setLayer] = useState<Layer>('temp');
  const [err, setErr] = useState('');
  const map = useRef<L.Map>();
  const group = useRef<L.LayerGroup>();

  useEffect(() => {
    const lat: number[] = [], lon: number[] = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { lat.push(+(place.lat + (y - 3) * STEP).toFixed(3)); lon.push(+(place.lon + (x - 3) * STEP * 1.5).toFixed(3)); }
    const a = new AbortController();
    setPts([]); setErr('');
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,wind_direction_10m,precipitation,cloud_cover,pressure_msl`, {signal: a.signal})
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then((j: any[]) => setPts((Array.isArray(j) ? j : [j]).map((r, i) => ({lat: lat[i], lon: lon[i], temp: r.current?.temperature_2m ?? null, wind: r.current?.wind_speed_10m ?? null, dir: r.current?.wind_direction_10m ?? null, rain: r.current?.precipitation ?? null, cloud: r.current?.cloud_cover ?? null, press: r.current?.pressure_msl ?? null}))))
      .catch(e => e.name !== 'AbortError' && setErr('Données de la carte indisponibles.'));
    return () => a.abort();
  }, [place.lat, place.lon]);

  useEffect(() => {
    const m = map.current; if (!m) return;
    group.current?.remove();
    const g = L.layerGroup().addTo(m); group.current = g;
    const half = STEP / 2;
    pts.forEach(p => {
      L.rectangle([[p.lat - half, p.lon - half * 1.5], [p.lat + half, p.lon + half * 1.5]], {stroke: false, fillColor: COLOR[layer](p), fillOpacity: layer === 'rain' || layer === 'cloud' ? 1 : .42, interactive: false}).addTo(g);
      const txt = layer === 'temp' ? `${U.temp(p.temp, u)}°` : layer === 'wind' ? `<span style="display:inline-block;transform:rotate(${(p.dir ?? 0) + 180}deg)">↑</span> ${U.wind(p.wind, u)}` : layer === 'rain' ? `${U.rain(p.rain, u)}` : layer === 'cloud' ? `${U.pct(p.cloud)} %` : U.pressure(p.press, u);
      L.marker([p.lat, p.lon], {icon: L.divIcon({className: 'map-lbl', html: txt, iconSize: [64, 20]}), interactive: false}).addTo(g);
    });
  }, [pts, layer, u, place.lat, place.lon]);

  const unit = layer === 'temp' ? U.tempUnit(u) : layer === 'wind' ? U.windUnit(u) : layer === 'rain' ? U.rainUnit(u) + ' (dernière heure)' : layer === 'cloud' ? '%' : U.pressUnit(u);
  return (
    <Card title="Cartes météo" className="span-all page-map" right={
      <div className="seg-ctl" role="radiogroup" aria-label="Couche">
        {LAYERS.map(([k, n]) => <button key={k} role="radio" aria-checked={layer === k} className={layer === k ? 'on' : ''} onClick={() => setLayer(k)}>{n}</button>)}
      </div>}>
      {err ? <ErrorBox text={err} /> : !pts.length && <Loading text="Chargement de la carte…" />}
      <MapView zoom={7} onMap={m => { map.current = m; group.current = undefined; }} />
      <p className="legend">Valeurs actuelles du modèle Open-Meteo sur une grille d'environ 50 km · unité : {unit}</p>
    </Card>
  );
}

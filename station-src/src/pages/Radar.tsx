import L from 'leaflet';
import {Pause, Play, SkipBack, SkipForward} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {MapView} from '../components/MapView';
import {Card, ErrorBox, Loading} from '../components/ui';
import {useStation} from '../store';

/* Radar de pluie animé (RainViewer : images radar des 2 dernières heures). */
interface Frame {time: number; path: string}

export function Radar() {
  const {settings} = useStation();
  const [frames, setFrames] = useState<Frame[]>([]);
  const [host, setHost] = useState('');
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(!settings.reducedMotion);
  const [err, setErr] = useState('');
  const map = useRef<L.Map>();
  const layers = useRef<Map<number, L.TileLayer>>(new Map());

  useEffect(() => {
    fetch('https://api.rainviewer.com/public/weather-maps.json')
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(j => { const f = j.radar?.past || []; if (!f.length) throw new Error(); setHost(j.host); setFrames(f); setI(f.length - 1); })
      .catch(() => setErr('Radar indisponible pour le moment (service RainViewer injoignable).'));
  }, []);

  // une couche par image, préchargée invisible ; on change juste l'opacité (pas de clignotement)
  useEffect(() => {
    const m = map.current; if (!m || !frames.length) return;
    const f = frames[i];
    frames.forEach((fr, k) => {
      if (Math.abs(k - i) > 1 && !layers.current.has(fr.time)) return;
      let l = layers.current.get(fr.time);
      if (!l) {
        l = L.tileLayer(`${host}${fr.path}/256/{z}/{x}/{y}/2/1_1.png`, {opacity: 0, zIndex: 5, maxNativeZoom: 7, maxZoom: 12, attribution: 'Radar <a href="https://www.rainviewer.com/">RainViewer</a>'});
        l.addTo(m); layers.current.set(fr.time, l);
      }
      l.setOpacity(fr.time === f.time ? .75 : 0);
    });
  }, [i, frames, host, settings.place]);

  useEffect(() => {
    if (!play || frames.length < 2) return;
    const id = setTimeout(() => setI(x => (x + 1) % frames.length), i === frames.length - 1 ? 1500 : 600);
    return () => clearTimeout(id);
  }, [play, i, frames.length]);

  const f = frames[i];
  const label = f ? new Date(f.time * 1000).toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'}) : '';
  return (
    <Card title="Radar de pluie" className="span-all page-map" right={f && <span className="badge num">{label}{i === frames.length - 1 ? ' · dernière image' : ''}</span>}>
      {err ? <ErrorBox text={err} /> : !frames.length && <Loading text="Chargement du radar…" />}
      <MapView zoom={7} onMap={m => { map.current = m; layers.current = new Map(); }} />
      {frames.length > 1 && (
        <div className="player">
          <button className="icon-btn" onClick={() => setI(x => (x - 1 + frames.length) % frames.length)} aria-label="Image précédente"><SkipBack size={18} /></button>
          <button className="icon-btn" onClick={() => setPlay(p => !p)} aria-label={play ? 'Pause' : 'Lecture'}>{play ? <Pause size={18} /> : <Play size={18} />}</button>
          <button className="icon-btn" onClick={() => setI(x => (x + 1) % frames.length)} aria-label="Image suivante"><SkipForward size={18} /></button>
          <input type="range" min={0} max={frames.length - 1} value={i} onChange={e => { setPlay(false); setI(+e.target.value); }} aria-label="Heure de l'image radar" />
        </div>
      )}
      <p className="legend"><span className="legend-bar" /> faible → forte pluie</p>
    </Card>
  );
}

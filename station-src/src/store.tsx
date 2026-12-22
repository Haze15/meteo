import {createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode} from 'react';
import type {Air} from './services/openmeteo';
import {fetchAir, fetchClimate, fetchWeather, serverPlace} from './services/openmeteo';
import type {Climate, Place, Settings, Weather} from './types';

/* État global : réglages (gardés dans le navigateur) + données météo (rafraîchies toutes les N minutes). */

export const DEFAULT_PLACE: Place = {name: 'Lycée Yves Thépot · Quimper', lat: 47.978, lon: -4.084};
const DEF: Settings = {
  place: DEFAULT_PLACE,
  units: {temp: 'C', wind: 'kmh', pressure: 'hPa', rain: 'mm'},
  theme: 'ios', favorites: [], recent: [], refreshMin: 10, reducedMotion: false,
};
const KEY = 'station.settings.v1';
const CACHE = 'station.weather.v1';

// le stockage du navigateur peut manquer (navigation privée, iframe) : on continue sans
const load = <T,>(k: string): T | null => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) as T : null; } catch { return null; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* rien */ } };

type Status = 'idle' | 'loading' | 'ok' | 'error';
interface Ctx {
  settings: Settings;
  set: (p: Partial<Settings>) => void;
  setTheme: (id: string) => void;
  weather: Weather | null;
  climate: Climate | null;
  air: Air | null;
  status: Status;
  error: string;
  stale: boolean;          // données du cache, la dernière mise à jour a échoué
  refresh: () => void;
}
const C = createContext<Ctx>(null as unknown as Ctx);
export const useStation = () => useContext(C);

export function StationProvider({children}: {children: ReactNode}) {
  const stored = load<Settings>(KEY);
  const [settings, setSettings] = useState<Settings>(() => {
    const s = {...DEF, ...stored, units: {...DEF.units, ...stored?.units}};
    if (!s.place.name?.trim()) s.place = {...s.place, name: DEFAULT_PLACE.name};   // ancien réglage au nom vide
    return s;
  });
  const [weather, setWeather] = useState<Weather | null>(() => {
    const w = load<Weather>(CACHE);
    return w && w.place.lat === settings.place.lat && w.place.lon === settings.place.lon ? w : null;
  });
  const [climate, setClimate] = useState<Climate | null>(null);
  const [air, setAir] = useState<Air | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  const ab = useRef<AbortController>();

  const set = useCallback((p: Partial<Settings>) => setSettings(s => ({...s, ...p})), []);
  const setTheme = useCallback((id: string) => setSettings(s => ({...s, theme: id, recent: [id, ...s.recent.filter(r => r !== id)].slice(0, 8)})), []);
  useEffect(() => save(KEY, settings), [settings]);

  // premier lancement : on prend le lieu réglé sur l'écran du lycée
  useEffect(() => {
    if (stored?.place) return;
    serverPlace().then(p => p && set({place: p}));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const {place, refreshMin} = settings;
  useEffect(() => {
    ab.current?.abort();
    const a = new AbortController(); ab.current = a;
    setStatus('loading');
    fetchWeather(place, a.signal)
      .then(w => { setWeather(w); save(CACHE, w); setStatus('ok'); setError(''); })
      .catch(e => { if (e.name !== 'AbortError') { setStatus('error'); setError(e.message); } });
    fetchAir(place, a.signal).then(setAir).catch(() => setAir(null));
    fetchClimate(place, a.signal).then(setClimate).catch(() => setClimate(null));
    const t = setTimeout(() => setTick(x => x + 1), Math.max(2, refreshMin) * 60000);
    return () => { clearTimeout(t); a.abort(); };
  }, [place, refreshMin, tick]);

  const samePlace = weather && weather.place.lat === place.lat && weather.place.lon === place.lon;
  return (
    <C.Provider value={{
      settings, set, setTheme,
      weather: samePlace ? weather : null, climate, air, status, error,
      stale: status === 'error' && !!samePlace,
      refresh: () => setTick(x => x + 1),
    }}>{children}</C.Provider>
  );
}

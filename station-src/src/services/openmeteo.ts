import type {Climate, Current, Day, Hour, Num, Place, Weather} from '../types';

/* Moteur météo : Open-Meteo (gratuit, sans clé). Toutes les valeurs viennent de l'API ;
   ce qui manque reste null et s'affiche « — ». */

const FORECAST = 'https://api.open-meteo.com/v1/forecast';
const GEOCODE = 'https://geocoding-api.open-meteo.com/v1/search';
const AIR = 'https://air-quality-api.open-meteo.com/v1/air-quality';

const CUR = 'temperature_2m,apparent_temperature,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,visibility,dew_point_2m,cloud_cover,precipitation,weather_code,is_day';
const HOUR = 'temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,relative_humidity_2m,pressure_msl,uv_index,cloud_cover,visibility,is_day';
const DAY = 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,uv_index_max,sunrise,sunset,sunshine_duration';

type Row = Record<string, unknown[]>;
const n = (v: unknown): Num => typeof v === 'number' && isFinite(v) ? v : null;

async function getJSON(url: string, signal?: AbortSignal): Promise<any> {
  let r: Response;
  try { r = await fetch(url, {signal}); }
  catch (e) { if ((e as Error).name === 'AbortError') throw e; throw new Error('Pas de connexion au service météo'); }
  if (r.status === 429) throw new Error('Trop de requêtes : le service météo demande de patienter');
  if (!r.ok) throw new Error(`Service météo indisponible (${r.status})`);
  const j = await r.json();
  if (j && j.error) throw new Error(j.reason || 'Réponse météo invalide');
  return j;
}

const hoursOf = (h: Row): Hour[] => ((h.time as string[]) || []).map((t, i) => ({
  time: t,
  temperature: n(h.temperature_2m?.[i]),
  feelsLike: n(h.apparent_temperature?.[i]),
  precipProb: n(h.precipitation_probability?.[i]),
  precipitation: n(h.precipitation?.[i]),
  code: n(h.weather_code?.[i]),
  windSpeed: n(h.wind_speed_10m?.[i]),
  windGust: n(h.wind_gusts_10m?.[i]),
  windDir: n(h.wind_direction_10m?.[i]),
  humidity: n(h.relative_humidity_2m?.[i]),
  pressure: n(h.pressure_msl?.[i]),
  uv: n(h.uv_index?.[i]),
  cloudCover: n(h.cloud_cover?.[i]),
  visibility: n(h.visibility?.[i]),
  isDay: h.is_day?.[i] !== 0,
}));

const daysOf = (d: Row): Day[] => ((d.time as string[]) || []).map((t, i) => ({
  date: t,
  code: n(d.weather_code?.[i]),
  tMax: n(d.temperature_2m_max?.[i]),
  tMin: n(d.temperature_2m_min?.[i]),
  precipSum: n(d.precipitation_sum?.[i]),
  precipProbMax: n(d.precipitation_probability_max?.[i]),
  windMax: n(d.wind_speed_10m_max?.[i]),
  gustMax: n(d.wind_gusts_10m_max?.[i]),
  windDir: n(d.wind_direction_10m_dominant?.[i]),
  uvMax: n(d.uv_index_max?.[i]),
  sunrise: (d.sunrise?.[i] as string) || null,
  sunset: (d.sunset?.[i] as string) || null,
  sunshine: n(d.sunshine_duration?.[i]),
}));

const q = (p: Place) => `latitude=${p.lat.toFixed(4)}&longitude=${p.lon.toFixed(4)}&timezone=auto`;

/** Actuel + 24 h + 7 jours + 7 derniers jours, en une requête. */
export async function fetchWeather(place: Place, signal?: AbortSignal): Promise<Weather> {
  const j = await getJSON(`${FORECAST}?${q(place)}&current=${CUR}&hourly=${HOUR}&daily=${DAY}&past_days=7&forecast_days=7`, signal);
  const c = j.current || {};
  const current: Current = {
    time: c.time || '',
    temperature: n(c.temperature_2m), feelsLike: n(c.apparent_temperature), humidity: n(c.relative_humidity_2m),
    pressure: n(c.pressure_msl), windSpeed: n(c.wind_speed_10m), windDir: n(c.wind_direction_10m), windGust: n(c.wind_gusts_10m),
    uv: n(c.uv_index), visibility: n(c.visibility), dewPoint: n(c.dew_point_2m), cloudCover: n(c.cloud_cover),
    precipitation: n(c.precipitation), code: n(c.weather_code), isDay: c.is_day !== 0,
  };
  const all = hoursOf(j.hourly || {});
  // l'heure courante en heure locale du lieu (même format que l'API : AAAA-MM-JJTHH:00)
  const nowH = (current.time || '').slice(0, 13) + ':00';
  let k = all.findIndex(h => h.time >= nowH);
  if (k < 0) k = all.length;
  const days = daysOf(j.daily || {});
  const today = nowH.slice(0, 10);
  return {
    place, timezone: j.timezone || 'auto', current,
    next24: all.slice(k, k + 24),
    hourly: all.slice(k),
    history: all.slice(Math.max(0, k - 24 * 7), k),
    daily: days.filter(d => d.date >= today).slice(0, 7),
    fetchedAt: Date.now(),
  };
}

/** Statistiques climatiques : les 92 derniers jours (maximum de l'API de prévision). */
export async function fetchClimate(place: Place, signal?: AbortSignal): Promise<Climate> {
  const j = await getJSON(`${FORECAST}?${q(place)}&daily=${DAY}&past_days=92&forecast_days=1`, signal);
  const days = daysOf(j.daily || {});
  return {days: days.slice(0, -1), fetchedAt: Date.now()};
}

export interface Air {aqi: Num; pm25: Num; pm10: Num; ozone: Num; no2: Num}
export async function fetchAir(place: Place, signal?: AbortSignal): Promise<Air> {
  const j = await getJSON(`${AIR}?${q(place)}&current=european_aqi,pm2_5,pm10,ozone,nitrogen_dioxide`, signal);
  const c = j.current || {};
  return {aqi: n(c.european_aqi), pm25: n(c.pm2_5), pm10: n(c.pm10), ozone: n(c.ozone), no2: n(c.nitrogen_dioxide)};
}

/** Recherche de ville (géocodage Open-Meteo). */
export async function searchPlaces(text: string, signal?: AbortSignal): Promise<Place[]> {
  const s = text.trim();
  if (s.length < 2) return [];
  const j = await getJSON(`${GEOCODE}?name=${encodeURIComponent(s)}&count=8&language=fr&format=json`, signal);
  return (j.results || []).map((r: any) => ({name: r.name, country: r.country, admin: r.admin1, lat: r.latitude, lon: r.longitude}));
}

/** Position de l'appareil (demande l'autorisation au navigateur). */
export function geolocate(): Promise<Place> {
  return new Promise((ok, ko) => {
    if (!('geolocation' in navigator)) return ko(new Error('Géolocalisation non disponible sur cet appareil'));
    navigator.geolocation.getCurrentPosition(
      p => ok({name: 'Ma position', lat: p.coords.latitude, lon: p.coords.longitude}),
      e => ko(new Error(e.code === 1 ? 'Géolocalisation refusée' : 'Position introuvable')),
      {timeout: 10000, maximumAge: 600000});
  });
}

/** Lieu réglé dans le panneau admin de l'écran (branche « config » du dépôt). */
export async function serverPlace(): Promise<Place | null> {
  try {
    const r = await fetch('https://raw.githubusercontent.com/Haze15/meteo/config/config.json', {cache: 'no-cache'});
    if (!r.ok) return null;
    const c = await r.json();
    return typeof c.lat === 'number' && typeof c.lon === 'number' ? {name: String(c.name || '').trim() || 'Lycée Yves Thépot · Quimper', lat: c.lat, lon: c.lon} : null;   // nom vide = nom masqué sur l'écran
  } catch { return null; }
}

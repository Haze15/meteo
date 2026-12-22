/* Données météo, toujours stockées en unités métriques (°C, km/h, hPa, mm, m).
   La conversion d'unités se fait à l'affichage (lib/units.ts) : changer d'unité
   ne relance jamais de requête. Une valeur absente vaut null, jamais 0. */

export type Num = number | null;

export interface Place {
  name: string;
  country?: string;
  admin?: string;
  lat: number;
  lon: number;
}

export interface Current {
  time: string;
  temperature: Num;
  feelsLike: Num;
  humidity: Num;
  pressure: Num;
  windSpeed: Num;
  windDir: Num;
  windGust: Num;
  uv: Num;
  visibility: Num;
  dewPoint: Num;
  cloudCover: Num;
  precipitation: Num;
  code: Num;
  isDay: boolean;
}

export interface Hour {
  time: string;
  temperature: Num;
  feelsLike: Num;
  precipProb: Num;
  precipitation: Num;
  code: Num;
  windSpeed: Num;
  windGust: Num;
  windDir: Num;
  humidity: Num;
  pressure: Num;
  uv: Num;
  cloudCover: Num;
  visibility: Num;
  isDay: boolean;
}

export interface Day {
  date: string;
  code: Num;
  tMax: Num;
  tMin: Num;
  precipSum: Num;
  precipProbMax: Num;
  windMax: Num;
  gustMax: Num;
  windDir: Num;
  uvMax: Num;
  sunrise: string | null;
  sunset: string | null;
  sunshine: Num; // secondes
}

export interface Weather {
  place: Place;
  timezone: string;
  current: Current;
  next24: Hour[];      // les 24 prochaines heures
  hourly: Hour[];      // toute la prévision horaire (7 jours)
  daily: Day[];        // 7 jours à partir d'aujourd'hui
  history: Hour[];     // les 7 derniers jours, heure par heure (relevés du modèle)
  fetchedAt: number;
}

export interface Climate {
  days: Day[];         // les 92 derniers jours
  fetchedAt: number;
}

export type TempUnit = 'C' | 'F';
export type WindUnit = 'kmh' | 'ms' | 'mph' | 'kn';
export type PressUnit = 'hPa' | 'inHg' | 'mmHg';
export type RainUnit = 'mm' | 'in';

export interface Units {
  temp: TempUnit;
  wind: WindUnit;
  pressure: PressUnit;
  rain: RainUnit;
}

export interface Settings {
  place: Place;
  units: Units;
  theme: string;
  favorites: string[];
  recent: string[];
  refreshMin: number;
  reducedMotion: boolean;
}

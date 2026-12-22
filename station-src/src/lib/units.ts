import type {Num, Units} from '../types';

/* Conversion à l'affichage. Les données restent en métrique. */
const dash = '—';
const fix = (v: number, d = 0) => v.toLocaleString('fr-FR', {minimumFractionDigits: d, maximumFractionDigits: d});

export const temp = (c: Num, u: Units, d = 0) => c == null ? dash : fix(u.temp === 'F' ? c * 9 / 5 + 32 : c, d);
export const tempUnit = (u: Units) => u.temp === 'F' ? '°F' : '°C';

const WIND = {kmh: [1, 'km/h'], ms: [1 / 3.6, 'm/s'], mph: [1 / 1.609344, 'mph'], kn: [1 / 1.852, 'nd']} as const;
export const wind = (kmh: Num, u: Units) => kmh == null ? dash : fix(kmh * WIND[u.wind][0], u.wind === 'ms' ? 1 : 0);
export const windUnit = (u: Units) => WIND[u.wind][1];

const PRESS = {hPa: [1, 'hPa', 0], inHg: [0.0295299830714, 'inHg', 2], mmHg: [0.750061683, 'mmHg', 0]} as const;
export const pressure = (hpa: Num, u: Units) => hpa == null ? dash : fix(hpa * PRESS[u.pressure][0], PRESS[u.pressure][2]);
export const pressUnit = (u: Units) => PRESS[u.pressure][1];

export const rain = (mm: Num, u: Units) => mm == null ? dash : u.rain === 'in' ? fix(mm / 25.4, 2) : fix(mm, mm < 10 && mm % 1 ? 1 : 0);
export const rainUnit = (u: Units) => u.rain === 'in' ? 'in' : 'mm';

export const pct = (v: Num) => v == null ? dash : fix(v);
export const visibility = (m: Num) => m == null ? dash : m >= 10000 ? fix(m / 1000) : fix(m / 1000, 1);
export const uv = (v: Num) => v == null ? dash : fix(v, 1);

/* Valeurs converties en nombre (pour les graphiques) */
export const tempN = (c: Num, u: Units) => c == null ? null : u.temp === 'F' ? c * 9 / 5 + 32 : c;
export const windN = (k: Num, u: Units) => k == null ? null : k * WIND[u.wind][0];
export const pressN = (h: Num, u: Units) => h == null ? null : h * PRESS[u.pressure][0];
export const rainN = (mm: Num, u: Units) => mm == null ? null : u.rain === 'in' ? mm / 25.4 : mm;

const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
export const compass = (deg: Num) => deg == null ? dash : DIRS[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];

export function uvLevel(v: Num): string {
  if (v == null) return dash;
  return v < 3 ? 'faible' : v < 6 ? 'modéré' : v < 8 ? 'élevé' : v < 11 ? 'très élevé' : 'extrême';
}

/* Échelle de Beaufort (km/h) */
export function beaufort(kmh: Num): number | null {
  if (kmh == null) return null;
  const lim = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
  const i = lim.findIndex(l => kmh < l);
  return i === -1 ? 12 : i;
}

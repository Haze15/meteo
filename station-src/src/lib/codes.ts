/* Codes météo WMO (Open-Meteo) → texte français et famille d'icône. */

export type Sky = 'clear' | 'partly' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm' | 'hail';

const T: Record<number, [string, Sky]> = {
  0: ['Ciel dégagé', 'clear'],
  1: ['Plutôt dégagé', 'clear'],
  2: ['Éclaircies', 'partly'],
  3: ['Couvert', 'cloudy'],
  45: ['Brouillard', 'fog'],
  48: ['Brouillard givrant', 'fog'],
  51: ['Bruine légère', 'drizzle'],
  53: ['Bruine', 'drizzle'],
  55: ['Bruine forte', 'drizzle'],
  56: ['Bruine verglaçante', 'drizzle'],
  57: ['Bruine verglaçante forte', 'drizzle'],
  61: ['Pluie faible', 'rain'],
  63: ['Pluie', 'rain'],
  65: ['Pluie forte', 'rain'],
  66: ['Pluie verglaçante', 'rain'],
  67: ['Pluie verglaçante forte', 'rain'],
  71: ['Neige faible', 'snow'],
  73: ['Neige', 'snow'],
  75: ['Neige forte', 'snow'],
  77: ['Grains de neige', 'snow'],
  80: ['Averses faibles', 'rain'],
  81: ['Averses', 'rain'],
  82: ['Averses violentes', 'rain'],
  85: ['Averses de neige', 'snow'],
  86: ['Fortes averses de neige', 'snow'],
  95: ['Orage', 'storm'],
  96: ['Orage avec grêle', 'hail'],
  99: ['Orage avec forte grêle', 'hail'],
};

export const codeText = (c: number | null) => c == null ? 'Inconnu' : (T[c] || ['Inconnu'])[0];
export const codeSky = (c: number | null): Sky => c == null ? 'cloudy' : (T[c] || ['', 'cloudy'])[1];

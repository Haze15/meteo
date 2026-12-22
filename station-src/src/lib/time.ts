/* Les heures de l'API sont déjà à l'heure locale du lieu (timezone=auto), sans décalage :
   on les lit comme du texte, sans passer par le fuseau du navigateur. */

const JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const JOURS_L = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

const ymd = (s: string) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };

export const hh = (s: string | null) => s ? s.slice(11, 13) + 'h' : '—';
export const hhmm = (s: string | null) => s ? s.slice(11, 16) : '—';
export const dayShort = (s: string) => JOURS[ymd(s).getUTCDay()];
export const dayLong = (s: string) => JOURS_L[ymd(s).getUTCDay()];
export const dayMonth = (s: string) => { const d = ymd(s); return `${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`; };
export const dayHour = (s: string) => `${dayShort(s)} ${hh(s)}`;

/** Durée entre deux heures locales « AAAA-MM-JJTHH:MM », en minutes. */
export const minutesBetween = (a: string, b: string) => {
  const t = (s: string) => ymd(s).getTime() / 60000 + +s.slice(11, 13) * 60 + +s.slice(14, 16);
  return t(b) - t(a);
};
export const duration = (min: number | null) => min == null ? '—' : `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, '0')}`;

export const ago = (ms: number) => {
  const m = Math.round((Date.now() - ms) / 60000);
  return m < 1 ? "à l'instant" : m < 60 ? `il y a ${m} min` : `il y a ${Math.round(m / 60)} h`;
};

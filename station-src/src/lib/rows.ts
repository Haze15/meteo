import type {Hour, Units} from '../types';
import {dayHour, hh} from './time';
import * as U from './units';

const r1 = (v: number | null) => v == null ? null : Math.round(v * 10) / 10;

/** Lignes prêtes pour les graphiques, déjà converties dans les unités choisies. */
export const hourRows = (hours: Hour[], u: Units, long = false) => hours.map(h => ({
  t: long ? dayHour(h.time) : hh(h.time),
  temp: r1(U.tempN(h.temperature, u)),
  feels: r1(U.tempN(h.feelsLike, u)),
  prob: h.precipProb,
  rain: r1(U.rainN(h.precipitation, u)),
  wind: r1(U.windN(h.windSpeed, u)),
  gust: r1(U.windN(h.windGust, u)),
  hum: h.humidity,
  press: r1(U.pressN(h.pressure, u)),
  uv: r1(h.uv),
  cloud: h.cloudCover,
  vis: h.visibility == null ? null : r1(h.visibility / 1000),
}));

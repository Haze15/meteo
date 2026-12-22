import {codeText} from '../lib/codes';
import {dayLong, dayMonth, hhmm} from '../lib/time';
import * as U from '../lib/units';
import {useStation} from '../store';
import {themeById} from '../themes/registry';
import {Signature} from '../themes/signatures';
import {WxIcon} from './ui';

/* Conditions actuelles. Certains thèmes remplacent le gros chiffre par leur composant signature
   (volets, afficheur 7 segments, terminal…) : voir themes/signatures.tsx. */
export function Hero() {
  const {weather: w, settings} = useStation();
  if (!w) return null;
  const c = w.current, u = settings.units, d = w.daily[0];
  const th = themeById(settings.theme);
  const t = U.temp(c.temperature, u);
  return (
    <section className="hero card" aria-label="Conditions actuelles">
      <div className="hero-top">
        <div>
          <h1 className="hero-place">{w.place.name}</h1>
          <p className="hero-date">{c.time ? `${dayLong(c.time)} ${dayMonth(c.time)} · ${hhmm(c.time)}` : ''}</p>
        </div>
        <WxIcon code={c.code} day={c.isDay} size={64} className="hero-ico" />
      </div>
      <Signature key={th.id} kind={th.signature} value={t} unit={U.tempUnit(u)} />
      <p className="hero-desc">{codeText(c.code)}</p>
      <p className="hero-sub">
        Ressenti <b className="num">{U.temp(c.feelsLike, u)}°</b>
        {d && <> · Max <b className="num">{U.temp(d.tMax, u)}°</b> · Min <b className="num">{U.temp(d.tMin, u)}°</b></>}
      </p>
    </section>
  );
}

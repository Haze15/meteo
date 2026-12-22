import {Segmented} from '../components/motion';
import {Check, Clock, Dices, Search, Star} from 'lucide-react';
import {useEffect, useMemo, useState, type CSSProperties} from 'react';
import {WxIcon} from '../components/ui';
import {codeText} from '../lib/codes';
import * as U from '../lib/units';
import {useStation} from '../store';
import {FxLayer} from '../themes/fx';
import {CATEGORIES, loadFont, THEMES, themeById, type Category, type Theme} from '../themes/registry';
import {Signature} from '../themes/signatures';
import {useThemeSwitch} from '../themes/useThemeSwitch';

/* Labo des thèmes : grand aperçu en direct, grille des 36 thèmes, recherche, catégories,
   favoris, récents, thème au hasard. Chaque aperçu est rendu avec le vrai thème (data-theme local). */

type Filter = 'Tous' | 'Favoris' | 'Récents' | Category;

function Mini({t}: {t: Theme}) {
  const {weather: w, settings} = useStation();
  const u = settings.units, c = w?.current;
  return (
    <div className="mini" data-theme={t.id}>
      <div className="app-bg" aria-hidden />
      <div className="mini-card card">
        <div className="mini-top"><span>{w?.place.name.split('·')[0] ?? 'Station'}</span><WxIcon code={c?.code ?? 2} day={c?.isDay ?? true} size={18} /></div>
        <div className="mini-t num">{c ? U.temp(c.temperature, u) : '14'}°</div>
        <div className="mini-d">{c ? codeText(c.code) : t.tag}</div>
      </div>
    </div>
  );
}

function Big({t}: {t: Theme}) {
  const {weather: w, settings} = useStation();
  const u = settings.units, c = w?.current;
  return (
    <div className="lab-big" data-theme={t.id} aria-label={`Aperçu du thème ${t.name}`}>
      <div className="app-bg" aria-hidden />
      <FxLayer fx={t.fx} off={settings.reducedMotion} key={t.id} />
      <div className="lab-big-in" key={t.id}>
        <section className="hero card">
          <div className="hero-top"><div><h1 className="hero-place">{w?.place.name ?? 'Station'}</h1><p className="hero-date">Aperçu en direct</p></div><WxIcon code={c?.code ?? 2} day={c?.isDay ?? true} size={52} className="hero-ico" /></div>
          <Signature kind={t.signature} value={c ? U.temp(c.temperature, u) : '14'} unit={U.tempUnit(u)} />
          <p className="hero-desc">{c ? codeText(c.code) : 'Éclaircies'}</p>
        </section>
        <section className="card lab-side">
          <div className="metric"><div className="metric-l">Vent</div><div className="metric-v"><span className="num">{c ? U.wind(c.windSpeed, u) : '18'}</span><small className="unit">{U.windUnit(u)}</small></div></div>
          <div className="metric"><div className="metric-l">Humidité</div><div className="metric-v"><span className="num">{c ? U.pct(c.humidity) : '72'}</span><small className="unit">%</small></div></div>
          <div className="metric"><div className="metric-l">Pression</div><div className="metric-v"><span className="num">{c ? U.pressure(c.pressure, u) : '1016'}</span><small className="unit">{U.pressUnit(u)}</small></div></div>
          <button className="btn">Bouton</button>
        </section>
      </div>
    </div>
  );
}

export function Lab() {
  const {settings, set} = useStation();
  const switchTheme = useThemeSwitch();
  const [q, setQ] = useState('');
  const [f, setF] = useState<Filter>('Tous');
  const [peek, setPeek] = useState(settings.theme);
  useEffect(() => { THEMES.forEach(loadFont); }, []);
  const cur = themeById(settings.theme);
  const fav = new Set(settings.favorites);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    let l = f === 'Favoris' ? THEMES.filter(t => fav.has(t.id)) : f === 'Récents' ? settings.recent.map(themeById) : f === 'Tous' ? THEMES : THEMES.filter(t => t.cat === f);
    if (s) l = l.filter(t => (t.name + ' ' + t.desc + ' ' + t.cat).toLowerCase().includes(s));
    return l;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, f, settings.favorites, settings.recent]);

  const toggleFav = (id: string) => set({favorites: fav.has(id) ? settings.favorites.filter(x => x !== id) : [...settings.favorites, id]});
  const apply = (id: string, e?: {clientX: number; clientY: number}) => { switchTheme(id, e); setPeek(id); };
  const pk = themeById(peek);

  return (
    <div className="lab">
      <div className="lab-head">
        <Big t={pk} />
        <div className="card lab-info">
          <p className="muted">{pk.id === cur.id ? 'Thème actuel' : 'Aperçu'} · {pk.cat}</p>
          <h3 className="lab-name">{pk.name}</h3>
          <p>{pk.desc}</p>
          <div className="lab-actions">
            <button className="btn btn-primary" onClick={e => apply(pk.id, e)} disabled={pk.id === cur.id}>{pk.id === cur.id ? <><Check size={16} aria-hidden /> Appliqué</> : 'Appliquer ce thème'}</button>
            <button className="btn" onClick={() => toggleFav(pk.id)} aria-pressed={fav.has(pk.id)}><Star size={16} aria-hidden fill={fav.has(pk.id) ? 'currentColor' : 'none'} /> {fav.has(pk.id) ? 'Favori' : 'Ajouter aux favoris'}</button>
            <button className="btn" onClick={e => { const p = THEMES.filter(t => t.id !== cur.id); apply(p[Math.floor(Math.random() * p.length)].id, e); }}><Dices size={16} aria-hidden /> Au hasard</button>
          </div>
          {settings.recent.length > 0 && <p className="lab-recent"><Clock size={14} aria-hidden /> Récents : {settings.recent.slice(0, 5).map(id => <button key={id} className="chip" onClick={() => setPeek(id)}>{themeById(id).name}</button>)}</p>}
        </div>
      </div>

      <div className="lab-tools">
        <label className="lab-search"><Search size={16} aria-hidden /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Chercher un thème…" aria-label="Chercher un thème" /></label>
        <Segmented wrap label="Catégorie" value={f} onChange={setF} options={(['Tous', 'Favoris', 'Récents', ...CATEGORIES] as Filter[]).map(x => [x, x] as const)} />
        <span className="muted">{list.length} thème{list.length > 1 ? 's' : ''}</span>
      </div>

      {list.length ? (
        <ul className="lab-grid">
          {list.map((t, i) => (
            <li key={t.id} style={{'--i': Math.min(i, 20)} as CSSProperties} className={'lab-item' + (t.id === cur.id ? ' cur' : '') + (t.id === peek ? ' peek' : '')}>
              <button className="lab-pick" onClick={() => setPeek(t.id)} onDoubleClick={e => apply(t.id, e)} onMouseEnter={() => setPeek(t.id)} onFocus={() => setPeek(t.id)} aria-label={`Aperçu : ${t.name}`}>
                <Mini t={t} />
              </button>
              <div className="lab-meta">
                <b>{t.name}</b>
                <button className="icon-btn" onClick={() => toggleFav(t.id)} aria-label={fav.has(t.id) ? `Retirer ${t.name} des favoris` : `Ajouter ${t.name} aux favoris`} aria-pressed={fav.has(t.id)}>
                  <Star size={16} fill={fav.has(t.id) ? 'currentColor' : 'none'} />
                </button>
              </div>
              <small className="muted">{t.cat}{t.id === cur.id ? ' · actuel' : ''}</small>
            </li>
          ))}
        </ul>
      ) : <p className="muted center">{f === 'Favoris' ? 'Pas encore de favori : clique sur l\'étoile d\'un thème.' : 'Aucun thème ne correspond.'}</p>}
    </div>
  );
}

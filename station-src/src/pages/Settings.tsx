import {MapPin, Palette, RotateCcw, Ruler, Timer} from 'lucide-react';
import {PlaceSearch} from '../components/PlaceSearch';
import {Card} from '../components/ui';
import {DEFAULT_PLACE, useStation} from '../store';
import {themeById} from '../themes/registry';
import type {Units} from '../types';

/* Réglages : lieu, unités, rafraîchissement, animations. Tout est gardé dans ce navigateur. */

function Choice<K extends keyof Units>({k, label, opts}: {k: K; label: string; opts: [Units[K], string][]}) {
  const {settings, set} = useStation();
  return (
    <div className="row">
      <span className="row-l">{label}</span>
      <div className="seg-ctl" role="radiogroup" aria-label={label}>
        {opts.map(([v, n]) => <button key={String(v)} role="radio" aria-checked={settings.units[k] === v} className={settings.units[k] === v ? 'on' : ''} onClick={() => set({units: {...settings.units, [k]: v}})}>{n}</button>)}
      </div>
    </div>
  );
}

export function Settings({go}: {go: (p: 'lab') => void}) {
  const {settings, set} = useStation();
  return (
    <div className="grid-set">
      <Card title="Lieu" icon={MapPin}>
        <p>Actuel : <b>{settings.place.name}</b> <small className="muted num">({settings.place.lat.toFixed(3)}, {settings.place.lon.toFixed(3)})</small></p>
        <PlaceSearch />
        <button className="btn btn-s" onClick={() => set({place: DEFAULT_PLACE})}>Revenir au lycée</button>
      </Card>
      <Card title="Unités" icon={Ruler}>
        <Choice k="temp" label="Température" opts={[['C', '°C'], ['F', '°F']]} />
        <Choice k="wind" label="Vent" opts={[['kmh', 'km/h'], ['ms', 'm/s'], ['mph', 'mph'], ['kn', 'nœuds']]} />
        <Choice k="pressure" label="Pression" opts={[['hPa', 'hPa'], ['mmHg', 'mmHg'], ['inHg', 'inHg']]} />
        <Choice k="rain" label="Pluie" opts={[['mm', 'mm'], ['in', 'pouces']]} />
      </Card>
      <Card title="Mise à jour" icon={Timer}>
        <div className="row">
          <label className="row-l" htmlFor="rf">Actualiser toutes les</label>
          <select id="rf" value={settings.refreshMin} onChange={e => set({refreshMin: +e.target.value})}>
            {[5, 10, 15, 30, 60].map(m => <option key={m} value={m}>{m} min</option>)}
          </select>
        </div>
        <label className="row check"><input type="checkbox" checked={settings.reducedMotion} onChange={e => set({reducedMotion: e.target.checked})} /> Moins d'animations</label>
      </Card>
      <Card title="Apparence" icon={Palette}>
        <p>Thème : <b>{themeById(settings.theme).name}</b></p>
        <button className="btn" onClick={() => go('lab')}>Ouvrir le labo des thèmes</button>
      </Card>
      <Card title="Réinitialiser" icon={RotateCcw}>
        <p className="muted">Efface les réglages, les favoris et le cache de ce navigateur.</p>
        <button className="btn btn-danger" onClick={() => { try { localStorage.removeItem('station.settings.v1'); localStorage.removeItem('station.weather.v1'); } catch { /* rien */ } location.reload(); }}>Tout réinitialiser</button>
      </Card>
    </div>
  );
}

import {Crosshair, MapPin, Search} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {geolocate, searchPlaces} from '../services/openmeteo';
import {useStation} from '../store';
import type {Place} from '../types';

/* Recherche de ville + bouton « ma position ». */
export function PlaceSearch() {
  const {settings, set} = useStation();
  const [q, setQ] = useState('');
  const [res, setRes] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [sel, setSel] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); setMsg(''); return; }
    const a = new AbortController();
    const t = setTimeout(() => searchPlaces(q, a.signal)
      .then(r => { setRes(r); setSel(0); setMsg(r.length ? '' : 'Aucune ville trouvée'); })
      .catch(e => e.name !== 'AbortError' && setMsg(e.message)), 280);
    return () => { clearTimeout(t); a.abort(); };
  }, [q]);

  useEffect(() => {
    const out = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener('mousedown', out);
    return () => removeEventListener('mousedown', out);
  }, []);

  const pick = (p: Place) => { set({place: {...p, name: p.name}}); setQ(''); setRes([]); setOpen(false); };
  const locate = () => { setMsg('Recherche de la position…'); setOpen(true); geolocate().then(pick).catch(e => setMsg(e.message)); };

  return (
    <div className="search" ref={box}>
      <MapPin size={16} aria-hidden className="search-pin" />
      <input
        value={q} placeholder={settings.place.name} aria-label="Chercher une ville" role="combobox"
        aria-expanded={open && res.length > 0} aria-controls="search-list" aria-autocomplete="list"
        onChange={e => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
        onKeyDown={e => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(res.length - 1, s + 1)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(0, s - 1)); }
          else if (e.key === 'Enter' && res[sel]) pick(res[sel]);
          else if (e.key === 'Escape') setOpen(false);
        }} />
      <Search size={15} aria-hidden className="search-ico" />
      <button className="icon-btn" onClick={locate} title="Utiliser ma position" aria-label="Utiliser ma position"><Crosshair size={17} /></button>
      {open && (res.length > 0 || msg) && (
        <ul className="search-list" id="search-list" role="listbox">
          {res.map((p, i) => (
            <li key={`${p.lat},${p.lon}`} role="option" aria-selected={i === sel} className={i === sel ? 'on' : ''} onMouseDown={() => pick(p)} onMouseEnter={() => setSel(i)}>
              <b>{p.name}</b><small>{[p.admin, p.country].filter(Boolean).join(', ')}</small>
            </li>
          ))}
          {msg && <li className="search-msg" aria-live="polite">{msg}</li>}
        </ul>
      )}
    </div>
  );
}

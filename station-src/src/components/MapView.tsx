import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {useEffect, useRef, type ReactNode} from 'react';
import {useStation} from '../store';
import {themeById} from '../themes/registry';

/* Carte Leaflet commune (radar + cartes). Fond clair ou sombre selon le thème. */
export function MapView({zoom = 7, onMap, children}: {zoom?: number; onMap: (m: L.Map) => void | (() => void); children?: ReactNode}) {
  const el = useRef<HTMLDivElement>(null);
  const {settings} = useStation();
  const {place} = settings;
  const dark = themeById(settings.theme).dark;
  const map = useRef<L.Map>();
  const base = useRef<L.TileLayer>();

  useEffect(() => {
    const m = L.map(el.current!, {zoomControl: true, attributionControl: true}).setView([place.lat, place.lon], zoom);
    map.current = m;
    L.circleMarker([place.lat, place.lon], {radius: 7, color: '#fff', weight: 2, fillColor: '#e5484d', fillOpacity: 1}).addTo(m).bindTooltip(place.name);
    const off = onMap(m);
    return () => { if (typeof off === 'function') off(); m.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.lat, place.lon]);

  useEffect(() => {
    const m = map.current; if (!m) return;
    base.current?.remove();
    base.current = L.tileLayer(`https://{s}.basemaps.cartocdn.com/${dark ? 'dark_all' : 'light_all'}/{z}/{x}/{y}{r}.png`, {
      subdomains: 'abcd', maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }).addTo(m);
    base.current.bringToBack();
  }, [dark, place.lat, place.lon]);

  return <div className="map-wrap"><div ref={el} className="map" role="application" aria-label="Carte" />{children}</div>;
}

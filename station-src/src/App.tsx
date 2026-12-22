import {Activity, BarChart3, CalendarDays, Cpu, FlaskConical, History as HistoryI, LayoutDashboard, Map as MapI, Menu, Radar as RadarI, Settings as SettingsI, Shuffle, X, type LucideIcon} from 'lucide-react';
import {lazy, Suspense, useEffect, useState} from 'react';
import {useGlider} from './components/motion';
import {PlaceSearch} from './components/PlaceSearch';
import {Skeleton} from './components/Skeleton';
import {ErrorBox, Loading} from './components/ui';
import {PAGES, useRoute, type Page} from './hooks/useRoute';
import {Climate} from './pages/Climate';
import {Dashboard} from './pages/Dashboard';
import {Forecast} from './pages/Forecast';
import {History} from './pages/History';
import {Lab} from './pages/Lab';
import {Live} from './pages/Live';
import {Sensors} from './pages/Sensors';
import {Settings} from './pages/Settings';
import {codeSky} from './lib/codes';
import {useStation} from './store';
import {FxLayer} from './themes/fx';
import {loadFont, themeById, THEMES} from './themes/registry';
import {useThemeSwitch} from './themes/useThemeSwitch';

// la carte (Leaflet) n'est chargée qu'en ouvrant Radar ou Cartes
const Radar = lazy(() => import('./pages/Radar').then(m => ({default: m.Radar})));
const Maps = lazy(() => import('./pages/Maps').then(m => ({default: m.Maps})));

const NAV: Record<Page, [string, LucideIcon]> = {
  dashboard: ['Tableau de bord', LayoutDashboard], live: ['En direct', Activity], forecast: ['Prévisions', CalendarDays],
  radar: ['Radar', RadarI], maps: ['Cartes', MapI], history: ['Historique', HistoryI], sensors: ['Capteurs', Cpu],
  climate: ['Climat', BarChart3], settings: ['Réglages', SettingsI], lab: ['Labo des thèmes', FlaskConical],
};
// pages qui n'ont pas besoin des données météo pour s'afficher
const STANDALONE: Page[] = ['radar', 'maps', 'settings', 'lab', 'climate'];

export function App() {
  const {settings, weather, status, error, stale, refresh} = useStation();
  const [page, go] = useRoute();
  const [menu, setMenu] = useState(false);
  const th = themeById(settings.theme);
  const switchTheme = useThemeSwitch();
  const motion = !settings.reducedMotion;
  const [navRef, navGlide] = useGlider<HTMLElement>(page);

  useEffect(() => { loadFont(th); document.documentElement.dataset.theme = th.id; document.documentElement.style.colorScheme = th.dark ? 'dark' : 'light'; }, [th]);
  useEffect(() => { setMenu(false); document.title = `${NAV[page][0]} · Station météo`; }, [page]);

  const view = (() => {
    if (!weather && !STANDALONE.includes(page)) return status === 'error' ? <ErrorBox text={error} onRetry={refresh} /> : <Skeleton />;
    switch (page) {
      case 'live': return <Live />;
      case 'forecast': return <Forecast />;
      case 'radar': return <Radar />;
      case 'maps': return <Maps />;
      case 'history': return <History />;
      case 'sensors': return <Sensors />;
      case 'climate': return <Climate />;
      case 'settings': return <Settings go={go} />;
      case 'lab': return <Lab />;
      default: return <Dashboard />;
    }
  })();

  return (
    <div className={'app' + (motion ? '' : ' no-motion')} data-theme={th.id} data-sky={weather ? (weather.current.isDay ? 'day' : 'night') : 'day'} data-wx={weather ? codeSky(weather.current.code) : 'partly'}>
      <div className="app-bg" aria-hidden />
      <FxLayer fx={th.fx} off={!motion} key={th.id} />
      <a href="#main" className="skip">Aller au contenu</a>
      <aside className={'side' + (menu ? ' open' : '')} aria-label="Navigation">
        <div className="brand"><span className="brand-dot" aria-hidden />Station<b>météo</b></div>
        <nav ref={navRef}>
          <i className="glider nav-glider" style={navGlide} aria-hidden />
          {PAGES.map(p => {
            const [n, I] = NAV[p];
            return <a key={p} href={'#/' + p} className={'nav' + (p === page ? ' on' : '')} aria-current={p === page ? 'page' : undefined}><I size={18} aria-hidden /><span>{n}</span></a>;
          })}
        </nav>
        <p className="side-foot">Données <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a></p>
      </aside>
      {menu && <div className="scrim" onClick={() => setMenu(false)} aria-hidden />}
      <div className="main-col">
        <header className="top">
          <button className="icon-btn menu-btn" onClick={() => setMenu(m => !m)} aria-label={menu ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menu}>{menu ? <X size={20} /> : <Menu size={20} />}</button>
          <h2 className="top-t">{NAV[page][0]}</h2>
          <PlaceSearch />
          <span className={'status status-' + (stale ? 'stale' : status)} role="status" title={stale ? error : undefined}>
            {status === 'loading' ? 'Mise à jour…' : stale ? 'Hors ligne' : status === 'ok' ? 'À jour' : ''}
          </span>
          <button className="icon-btn" title="Thème au hasard" aria-label="Thème au hasard" onClick={e => {
            const pool = THEMES.filter(t => t.id !== th.id);
            switchTheme(pool[Math.floor(Math.random() * pool.length)].id, e);
          }}><Shuffle size={18} /></button>
        </header>
        {stale && <div className="banner" role="alert">Pas de connexion : dernières données connues affichées. ({error})</div>}
        <main id="main" className={'page page-' + page} key={page}><Suspense fallback={<Loading text="Chargement de la carte…" />}>{view}</Suspense></main>
      </div>
    </div>
  );
}

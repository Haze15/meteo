import {flushSync} from 'react-dom';
import {useStation} from '../store';
import {loadFont, themeById} from './registry';

/* Change de thème sans recharger : le nouveau thème se dévoile en cercle depuis le point cliqué
   (View Transitions), puis le chiffre de la température joue l'entrée propre au thème (Hero le remonte). */
export function useThemeSwitch() {
  const {setTheme, settings} = useStation();
  return (id: string, from?: {clientX: number; clientY: number}) => {
    loadFont(themeById(id));
    const run = () => flushSync(() => setTheme(id));
    const d = document as Document & {startViewTransition?: (f: () => void) => {ready: Promise<void>}};
    if (settings.reducedMotion || !d.startViewTransition) { run(); return; }
    const x = from?.clientX || innerWidth / 2, y = from?.clientY || innerHeight / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = d.startViewTransition(run);
    vt.ready.then(() => document.documentElement.animate(
      {clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`]},
      {duration: 720, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)'}))
      .catch(() => { /* transition annulée : rien à faire */ });
  };
}

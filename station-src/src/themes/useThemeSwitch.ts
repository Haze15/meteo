import {flushSync} from 'react-dom';
import {useStation} from '../store';
import {loadFont, themeById} from './registry';

/* Change de thème sans recharger : fondu enchaîné (View Transitions) quand le navigateur le permet,
   puis l'animation d'entrée propre au thème (classe .theme-in, voir styles/base.css). */
export function useThemeSwitch() {
  const {setTheme, settings} = useStation();
  return (id: string) => {
    loadFont(themeById(id));
    const root = document.querySelector('.app');
    const run = () => flushSync(() => setTheme(id));
    const d = document as Document & {startViewTransition?: (f: () => void) => unknown};
    if (!settings.reducedMotion && d.startViewTransition) d.startViewTransition(run); else run();
    if (root && !settings.reducedMotion) {
      root.classList.remove('theme-in'); void (root as HTMLElement).offsetWidth; root.classList.add('theme-in');
      setTimeout(() => root.classList.remove('theme-in'), 1400);
    }
  };
}

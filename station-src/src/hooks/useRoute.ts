import {useEffect, useState} from 'react';

/* Navigation par l'ancre de l'URL (#/radar…) : marche sur GitHub Pages sans configuration serveur. */
export const PAGES = ['dashboard', 'live', 'forecast', 'radar', 'maps', 'history', 'sensors', 'climate', 'settings', 'lab'] as const;
export type Page = typeof PAGES[number];

const read = (): Page => {
  const p = location.hash.replace(/^#\/?/, '') as Page;
  return PAGES.includes(p) ? p : 'dashboard';
};

export function useRoute(): [Page, (p: Page) => void] {
  const [page, setPage] = useState<Page>(read);
  useEffect(() => {
    const on = () => setPage(read());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return [page, p => { location.hash = '/' + p; }];
}

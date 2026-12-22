import {useEffect, useLayoutEffect, useRef, useState, type CSSProperties} from 'react';

/* Briques de mouvement réutilisables. Règles : seulement transform et opacity (fluide à 60 i/s),
   courbes et durées des variables --e-* et --d-* (styles/base.css), tout coupé par « Moins d'animations ». */

const DIGITS = '0123456789'.split('');

/** Chiffres à rouleaux : chaque chiffre glisse jusqu'à sa valeur (au montage, puis à chaque changement). */
export function Roll({text, className = ''}: {text: string; className?: string}) {
  const [on, setOn] = useState(false);
  useEffect(() => { const r = requestAnimationFrame(() => setOn(true)); return () => cancelAnimationFrame(r); }, []);
  const chars = [...text];
  return (
    <span className={'roll ' + className}>
      <span className="sr">{text}</span>
      {chars.map((c, i) => {
        const k = chars.length - i;   // clé comptée depuis la droite : les unités gardent leur rouleau quand le nombre s'allonge
        return /\d/.test(c)
          ? <span key={'d' + k} className="roll-d" aria-hidden><span className="roll-s" style={{transform: `translateY(${on ? -+c * 10 : 0}%)`, transitionDelay: `${(chars.length - i - 1) * 40}ms`}}>{DIGITS.map(d => <span key={d}>{d}</span>)}</span></span>
          : <span key={'c' + k} className="roll-c" aria-hidden>{c}</span>;
      })}
    </span>
  );
}

/** Pastille qui glisse sous l'élément actif (.on) d'un conteneur : menu, onglets, choix. */
export function useGlider<T extends HTMLElement>(dep: unknown) {
  const ref = useRef<T>(null);
  const [style, setStyle] = useState<CSSProperties>({opacity: 0});
  const ready = useRef(false);
  useLayoutEffect(() => {
    const box = ref.current; if (!box) return;
    const place = () => {
      const el = box.querySelector<HTMLElement>(':scope > .on');
      if (!el) { setStyle({opacity: 0}); return; }
      setStyle({opacity: 1, width: el.offsetWidth, height: el.offsetHeight, transform: `translate(${el.offsetLeft}px, ${el.offsetTop}px)`,
        transition: ready.current ? undefined : 'none'});   // pas d'animation au premier placement
      ready.current = true;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(box); box.querySelectorAll(':scope > :not(.glider)').forEach(c => ro.observe(c));
    return () => ro.disconnect();
  }, [dep]);
  return [ref, style] as const;
}

/** Choix segmenté avec pastille glissante. */
export function Segmented<T extends string>({value, options, onChange, label, wrap}: {value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void; label: string; wrap?: boolean}) {
  const [ref, style] = useGlider<HTMLDivElement>(value);
  return (
    <div className={'seg-ctl' + (wrap ? ' wrap' : '')} role="radiogroup" aria-label={label} ref={ref}>
      <i className="glider" style={style} aria-hidden />
      {options.map(([v, n]) => <button key={v} role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{n}</button>)}
    </div>
  );
}

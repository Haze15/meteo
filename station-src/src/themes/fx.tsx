import {memo, useEffect, useRef} from 'react';
import type {Fx} from './registry';

/* Ambiance animée en fond (derrière le contenu, ne capte pas la souris).
   Particules en CSS ; la pluie de code « Matrix » est dessinée sur un canvas.
   Désactivée si l'utilisateur demande moins d'animations. */

const COUNT: Partial<Record<Fx, number>> = {clouds: 6, 'rain-neon': 40, embers: 26, stars: 50, snow: 60, bubbles: 22, sakura: 24, sparkles: 26, bats: 7, dust: 22, shapes: 9, gears: 5, chalkdust: 24, speed: 28};
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

function CodeRain() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!, g = c.getContext('2d')!;
    let raf = 0, cols: number[] = [], last = 0;
    const fit = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; cols = Array.from({length: Math.ceil(c.width / 16)}, () => rnd(-40, 0)); };
    fit(); addEventListener('resize', fit);
    const step = (t: number) => {
      raf = requestAnimationFrame(step);
      if (t - last < 60) return; last = t;
      g.fillStyle = 'rgba(0,10,2,.14)'; g.fillRect(0, 0, c.width, c.height);
      g.font = '15px "Share Tech Mono",monospace';
      cols.forEach((y, i) => {
        g.fillStyle = Math.random() < .08 ? '#d6ffe0' : '#2bd45a';
        g.fillText(String.fromCharCode(0x30a0 + Math.floor(Math.random() * 96)), i * 16, y * 16);
        cols[i] = y * 16 > c.height && Math.random() > .975 ? 0 : y + 1;
      });
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); };
  }, []);
  return <canvas ref={cv} className="fx-canvas" />;
}

export const FxLayer = memo(function FxLayer({fx, off}: {fx: Fx; off?: boolean}) {
  if (off || fx === 'none') return null;
  if (fx === 'code') return <div className="fx fx-code" aria-hidden><CodeRain /></div>;
  const n = COUNT[fx] || 0;
  return (
    <div className={'fx fx-' + fx} aria-hidden>
      {fx === 'grid' && <><i className="fx-sun" /><i className="fx-floor" /></>}
      {fx === 'scan' && <i className="fx-beam" />}
      {fx === 'noise' && <><i className="fx-grain" /><i className="fx-rec">● REC</i></>}
      {fx === 'pulsar' && <><i className="fx-neb" /><i className="fx-pulsar" /></>}
      {Array.from({length: n}, (_, i) => (
        <i key={i} className="p" style={{
          left: `${rnd(0, 100)}%`, top: `${rnd(0, 100)}%`,
          animationDelay: `${-rnd(0, 20)}s`, animationDuration: `${rnd(.7, 1.4) * 10}s`,
          ['--s' as string]: rnd(.5, 1.5).toFixed(2), ['--x' as string]: `${rnd(-60, 60).toFixed(0)}px`,
        }} />
      ))}
    </div>
  );
});

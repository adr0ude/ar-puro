import { useEffect, useRef } from 'react';
import GameTop from './GameTop.jsx';
import Snd from '../../services/sound.js';
import { pad } from '../../models/time.js';

const DUR = 180, IN = 4, OUT = 6;

export default function BreathGame({ onDone, onExit }) {
  const ar = useRef(null), tg = useRef(null), me = useRef(null), cue = useRef(null), bt = useRef(null), bs = useRef(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    let down = false, p = 0.5, acc = 0, n = 0, raf;
    const t0 = performance.now();
    let last = t0;
    const on = (e) => { down = true; e.preventDefault(); };
    const off = () => { down = false; };
    const kd = (e) => { if (e.code === 'Space') { down = true; e.preventDefault(); } };
    const ku = (e) => { if (e.code === 'Space') down = false; };
    const el0 = ar.current;
    el0.addEventListener('pointerdown', on);
    window.addEventListener('pointerup', off);
    window.addEventListener('pointercancel', off);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    const cleanup = () => {
      Snd.breath(0);
      cancelAnimationFrame(raf);
      el0.removeEventListener('pointerdown', on);
      window.removeEventListener('pointerup', off);
      window.removeEventListener('pointercancel', off);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
    const loop = (now) => {
      const dt = (now - last) / 1000; last = now;
      const el = (now - t0) / 1000, c = el % (IN + OUT), inh = c < IN;
      const tgt = inh ? 0.5 + 0.5 * (c / IN) : 1 - 0.5 * ((c - IN) / OUT);
      p += down ? (dt * 0.5) / IN : (-dt * 0.5) / OUT;
      p = Math.max(0.5, Math.min(1, p));
      acc += Math.max(0, 1 - Math.abs(p - tgt) * 4); n++;
      tg.current.style.transform = `scale(${tgt})`;
      me.current.style.transform = `scale(${p})`;
      cue.current.textContent = inh ? 'Inspire… segure' : 'Expire… solte';
      Snd.breath(down ? 'in' : 'out');
      const left = Math.max(0, DUR - el);
      bt.current.textContent = `${Math.floor(left / 60)}:${pad(Math.floor(left % 60))}`;
      bs.current.textContent = `Sintonia ${Math.round((acc / n) * 100)}%`;
      if (left <= 0) { cleanup(); doneRef.current(`Sintonia de ${Math.round((acc / n) * 100)}%`); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return cleanup;
  }, []);

  return (
    <>
      <GameTop title="Segura a Onda" onExit={onExit} />
      <div className="hud"><span ref={bt}>3:00</span><span ref={bs}>Sintonia 0%</span></div>
      <div className="breath" ref={ar}>
        <div className="tg" ref={tg} /><div className="me" ref={me} />
        <div className="cue" ref={cue}>Segure para inspirar</div>
      </div>
      <p className="note">Segure o dedo, o mouse ou a barra de espaço enquanto o círculo pontilhado cresce. Solte quando ele diminuir. Siga o tamanho dele.</p>
    </>
  );
}

import { useEffect, useRef } from 'react';
import GameTop from './GameTop.jsx';
import Snd from '../../services/sound.js';
import { pad } from '../../models/time.js';

const DUR = 90, LIVES = 5;

export default function ApagaGame({ onDone, onRestart, onExit }) {
  const arRef = useRef(null), atRef = useRef(null), alvRef = useRef(null), asRef = useRef(null), avdRef = useRef(null);
  const cb = useRef({ onDone, onRestart });
  cb.current = { onDone, onRestart };

  useEffect(() => {
    const ar = arRef.current;
    let score = 0, miss = 0, shots = 0, streak = 0, tm, iv, rt, ended = false;
    const t0 = Date.now();
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    const lvl = () => 1 + Math.floor(score / 5);
    const hud = () => {
      asRef.current.textContent = `Apagados ${score}`;
      avdRef.current.innerHTML = Array.from({ length: LIVES }, (_, i) => `<i class="${i < LIVES - miss ? '' : 'lost'}"></i>`).join('');
      alvRef.current.textContent = `Nível ${lvl()}${streak >= 5 ? ` · ${streak} seguidos` : ''}`;
    };
    const fx = (cls, x, y, txt = '') => {
      const f = document.createElement('div'); f.className = cls; f.textContent = txt;
      f.style.left = `${x}px`; f.style.top = `${y}px`; ar.appendChild(f); later(() => f.remove(), 1000);
    };
    const splash = (x, y, hit) => {
      const sp = document.createElement('div'); sp.className = 'splash'; sp.style.left = `${x}px`; sp.style.top = `${y}px`;
      let h = '<b></b>'; const n = hit ? 12 : 7;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, d = (hit ? 34 : 22) + Math.random() * (hit ? 30 : 16);
        h += `<i style="--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d - 10).toFixed(0)}px;--rot:${(a * 57).toFixed(0)}deg;width:${(5 + Math.random() * 5).toFixed(0)}px;height:${(5 + Math.random() * 5).toFixed(0)}px"></i>`;
      }
      if (hit) h += '<u></u><u></u><u></u>';
      sp.innerHTML = h; ar.appendChild(sp); later(() => sp.remove(), 1100);
    };
    // tiro na arena: água cai mesmo se errar (conta para a precisão)
    const shoot = (e) => {
      if (ended) return;
      const r = ar.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; shots++;
      const c = e.target.closest('.cig');
      if (c && !c.dataset.x) {
        c.dataset.x = 1; score++; streak++; c.classList.add('out'); later(() => c.remove(), 600);
        Snd.splash(true); Snd.score(streak); if (score % 5 === 0) later(Snd.level, 120);
        splash(x, y, true); fx('pop', x + 14, y - 34, streak >= 5 ? `+1 ×${streak}` : '+1');
      } else { streak = 0; Snd.splash(false); splash(x, y, false); }
      hud(); e.preventDefault();
    };
    ar.addEventListener('pointerdown', shoot);

    const gameOver = () => {
      if (ended) return; ended = true; clearTimeout(tm); clearInterval(iv); Snd.thud();
      ar.querySelectorAll('.cig').forEach((c) => { c.dataset.x = 1; c.classList.add('out'); });
      const g = document.createElement('div'); g.className = 'gover';
      g.innerHTML = `<b>Game over</b><span>${score} apagados · nível ${lvl()}</span><em>recomeçando em <i class="gcd">3</i>…</em><button class="pri gnow">Jogar de novo agora</button>`;
      ar.appendChild(g);
      let n = 3;
      const go = () => { clearInterval(rt); cb.current.onRestart(); };
      g.querySelector('.gnow').addEventListener('pointerdown', (e) => e.stopPropagation());
      g.querySelector('.gnow').addEventListener('click', (e) => { e.stopPropagation(); go(); });
      rt = setInterval(() => { n--; const el = g.querySelector('.gcd'); if (el) el.textContent = n; if (n <= 0) go(); }, 1000);
    };
    const spawn = () => {
      const sp = Math.pow(0.962, score), sc = Math.max(0.575, 1 - score * 0.0119); // cada acerto acelera e encolhe
      const W = ar.clientWidth, H = ar.clientHeight;
      const x = 10 + Math.random() * Math.max(1, W - 140), y = 10 + Math.random() * Math.max(1, H - 60);
      const c = document.createElement('button'); c.className = 'cig'; c.setAttribute('aria-label', 'Apagar cigarro');
      c.style.cssText = `left:${x}px;top:${y}px;--r:${(Math.random() * 50 - 25).toFixed(0)}deg;--s:${sc.toFixed(2)};--d:${Math.max(0.86, 3.68 * sp).toFixed(2)}s`;
      c.innerHTML = '<i class="f"></i><i class="b"></i><i class="e"></i>';
      c.querySelector('.b').addEventListener('animationend', () => {
        if (c.dataset.x) return; c.dataset.x = 1; miss++; streak = 0; Snd.burn(); hud(); fx('puff', x + 70, y - 20); c.remove();
        if (miss >= LIVES) gameOver();
      });
      ar.appendChild(c);
      tm = setTimeout(spawn, Math.max(370, 1495 * sp));
    };
    hud();
    tm = setTimeout(spawn, 400);
    iv = setInterval(() => {
      const left = Math.max(0, DUR - (Date.now() - t0) / 1000);
      atRef.current.textContent = `${Math.floor(left / 60)}:${pad(Math.floor(left % 60))}`;
      if (left <= 0) {
        ended = true; clearTimeout(tm); clearInterval(iv);
        cb.current.onDone(`${score} cigarros apagados`, `Nível ${lvl()} · precisão ${shots ? Math.round((score / shots) * 100) : 0}%`);
      }
    }, 250);

    return () => {
      ended = true; clearTimeout(tm); clearInterval(iv); clearInterval(rt);
      timers.forEach(clearTimeout);
      ar.removeEventListener('pointerdown', shoot);
      ar.replaceChildren();
    };
  }, []);

  return (
    <>
      <GameTop title="Apaga o Cigarro" onExit={onExit} />
      <div className="hud">
        <span ref={atRef}>1:30</span><span ref={alvRef}>Nível 1</span><span ref={asRef}>Apagados 0</span>
        <span id="avd" ref={avdRef} aria-label="Vidas" />
      </div>
      <div className="arena aim" ref={arRef} />
      <p className="note">Clique nos cigarros para jogar água. A cada um que você apaga, os próximos queimam mais rápido e ficam menores. Deixou 5 queimarem até o fim? Game over.</p>
    </>
  );
}

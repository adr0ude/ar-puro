import { useEffect, useRef } from 'react';
import GameTop from './GameTop.jsx';
import Snd from '../../services/sound.js';

const ROUNDS = 3;
const L_PATH = 'M185 110 C150 100 90 130 70 220 C55 290 70 330 110 335 C150 340 180 320 185 290 Z';
const R_PATH = 'M215 110 C250 100 310 130 330 220 C345 290 330 330 290 335 C250 340 220 320 215 290 Z';

export default function LimpoGame({ onDone, onExit }) {
  const arRef = useRef(null), lcRef = useRef(null), ldRef = useRef(null), lmRef = useRef(null), lrRef = useRef(null), lpRef = useRef(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const ar = arRef.current, lc = lcRef.current, ld = ldRef.current;
    const bg = lc.getContext('2d'), dt = ld.getContext('2d', { willReadFrequently: true });
    const L = new Path2D(L_PATH), R = new Path2D(R_PATH);
    let round = 1, dpr = 1, W = 0, H = 0, s = 1, ox = 0, oy = 0, total = 1, down = false, lx = 0, ly = 0, busy = false, nx;
    const xf = (c) => c.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
    const drawLung = () => {
      bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, lc.width, lc.height); xf(bg);
      bg.fillStyle = '#e8707f'; bg.fillRect(192, 20, 16, 100);
      bg.strokeStyle = '#e8707f'; bg.lineWidth = 12; bg.lineCap = 'round';
      bg.beginPath(); bg.moveTo(200, 110); bg.lineTo(165, 150); bg.moveTo(200, 110); bg.lineTo(235, 150); bg.stroke();
      const g = bg.createLinearGradient(0, 100, 0, 340); g.addColorStop(0, '#ffb3bd'); g.addColorStop(1, '#f07a8a');
      bg.fillStyle = g; bg.fill(L); bg.fill(R);
      bg.strokeStyle = '#ffffff'; bg.globalAlpha = 0.35; bg.lineWidth = 3;
      [[150, 170, 110, 250], [140, 220, 95, 300], [250, 170, 290, 250], [260, 220, 305, 300]].forEach(([a, b, c, d]) => {
        bg.beginPath(); bg.moveTo(a, b); bg.quadraticCurveTo((a + c) / 2 + 10, (b + d) / 2, c, d); bg.stroke();
      });
      bg.globalAlpha = 1;
    };
    const count = () => { const d = dt.getImageData(0, 0, ld.width, ld.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 40) n++; return n; };
    const dirty = () => {
      dt.globalCompositeOperation = 'source-over'; dt.setTransform(1, 0, 0, 1, 0, 0); dt.clearRect(0, 0, ld.width, ld.height);
      xf(dt); dt.save(); const both = new Path2D(); both.addPath(L); both.addPath(R); dt.clip(both);
      for (let i = 0; i < 90 + round * 45; i++) {
        const x = 60 + Math.random() * 280, y = 105 + Math.random() * 235, r = 12 + Math.random() * (16 + round * 6);
        const g = dt.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(30,30,32,1)'); g.addColorStop(0.7, 'rgba(60,62,64,.95)'); g.addColorStop(1, 'rgba(90,92,94,0)');
        dt.fillStyle = g; dt.beginPath(); dt.arc(x, y, r, 0, 7); dt.fill();
      }
      dt.restore(); total = Math.max(1, count()); lpRef.current.textContent = '0% limpo';
    };
    const size = () => {
      dpr = devicePixelRatio || 1; W = ar.clientWidth; H = ar.clientHeight; s = Math.min(W / 400, H / 360) * 0.95; ox = (W - 400 * s) / 2; oy = (H - 360 * s) / 2;
      for (const c of [lc, ld]) { c.width = W * dpr; c.height = H * dpr; }
      drawLung(); dirty();
    };
    const pos = (e) => { const r = ld.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const scrub = (x, y) => {
      dt.setTransform(1, 0, 0, 1, 0, 0); dt.globalCompositeOperation = 'destination-out'; dt.lineCap = 'round'; dt.lineWidth = 20 * dpr * Math.max(0.7, s);
      if (Math.hypot(x - lx, y - ly) < 3 && lx !== x) return; // ignora micro-movimentos
      Snd.scrub(Math.hypot(x - lx, y - ly));
      dt.globalAlpha = 0.24 - round * 0.03; dt.strokeStyle = '#000';
      dt.beginPath(); dt.moveTo(lx * dpr, ly * dpr); dt.lineTo(x * dpr + 0.01, y * dpr); dt.stroke(); dt.globalAlpha = 1;
      lx = x; ly = y;
    };
    const pd = (e) => { if (busy) return; down = true; [lx, ly] = pos(e); ld.setPointerCapture(e.pointerId); scrub(lx, ly); e.preventDefault(); };
    const pm = (e) => { if (down && !busy) scrub(...pos(e)); };
    const up = () => { down = false; };
    ld.addEventListener('pointerdown', pd); ld.addEventListener('pointermove', pm);
    ld.addEventListener('pointerup', up); ld.addEventListener('pointercancel', up);
    const iv = setInterval(() => {
      if (busy) return;
      const p = Math.min(100, Math.round((1 - count() / total) * 100)); lpRef.current.textContent = `${p}% limpo`;
      if (p >= 95) {
        busy = true; down = false; dt.setTransform(1, 0, 0, 1, 0, 0); dt.clearRect(0, 0, ld.width, ld.height); lpRef.current.textContent = '100% limpo';
        lmRef.current.textContent = round < ROUNDS ? 'Pulmão limpo! Respira fundo…' : 'Os 3 pulmões estão limpos!';
        lmRef.current.classList.add('on'); Snd.clink();
        nx = setTimeout(() => {
          lmRef.current.classList.remove('on');
          if (round >= ROUNDS) { clearInterval(iv); doneRef.current(`${ROUNDS} pulmões limpos`); return; }
          round++; lrRef.current.textContent = `Rodada ${round} de ${ROUNDS}`; dirty(); busy = false;
        }, 1600);
      }
    }, 300);
    size(); // desenha a fuligem antes da primeira checagem
    const ro = new ResizeObserver(() => { if (ar.clientWidth !== W || ar.clientHeight !== H) size(); });
    ro.observe(ar);
    return () => {
      clearInterval(iv); clearTimeout(nx); ro.disconnect();
      ld.removeEventListener('pointerdown', pd); ld.removeEventListener('pointermove', pm);
      ld.removeEventListener('pointerup', up); ld.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <>
      <GameTop title="Pulmão Limpo" onExit={onExit} />
      <div className="hud"><span ref={lrRef}>Rodada 1 de {ROUNDS}</span><span ref={lpRef}>0% limpo</span></div>
      <div className="arena lung" ref={arRef}>
        <canvas ref={lcRef} /><canvas ref={ldRef} /><div className="lmsg" ref={lmRef} />
      </div>
      <p className="note">Segure e arraste o dedo ou o mouse para esfregar a fuligem. Ela é grudenta: cada ponto pede várias esfregadas. Cada pulmão limpo é um pouco do que está acontecendo de verdade no seu corpo.</p>
    </>
  );
}

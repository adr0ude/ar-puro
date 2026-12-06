import { MS } from '../../models/time.js';

// Copo americano a giz que enche de cachaça conforme o tempo sem cigarro; cheio com 1 mês.
export default function GlassScene({ ms }) {
  const hrs = ms / MS.h, days = ms / MS.d;
  const g = Math.min(1, Math.log(1 + hrs) / Math.log(1 + 24 * 60));
  const full = days >= 30;
  const T = 62, B = 310;
  const xl = (y) => 130 + ((y - T) / (B - T)) * 20;
  const xr = (y) => 270 - ((y - T) / (B - T)) * 20;
  const glass = `M130 ${T} L150 ${B} Q200 ${B + 8} 250 ${B} L270 ${T}`;
  const lvl = B - 6 - (full ? 1 : g * 0.92) * (B - 6 - 118);
  const facets = Array.from({ length: 7 }, (_, k) => { const t = (k + 1) / 8; return `M${(130 + 140 * t).toFixed(1)} 122 L${(150 + 100 * t).toFixed(1)} ${B - 4}`; });
  const hatch = []; for (let x = 120; x < 300; x += 11) hatch.push(`M${x} ${B} L${x + 60} ${lvl}`);
  const bubbles = full ? [[170, 250, 4], [214, 200, 3], [236, 280, 5], [190, 170, 3]] : [];
  const ay = full ? 96 : Math.max(110, lvl - 20);
  const arrow = full
    ? `M300 96 C 322 80 336 78 348 60 M300 96 l14 -2 M300 96 l2 14`
    : `M300 ${ay} C 322 ${Math.max(94, lvl - 36)} 336 ${Math.max(92, lvl - 38)} 348 ${Math.max(74, lvl - 56)} M300 ${ay} l14 -2 M300 ${ay} l2 14`;
  const ty = full ? 52 : Math.max(66, lvl - 62);

  return (
    <svg viewBox="0 0 400 360" preserveAspectRatio="xMidYMax meet" aria-label="Copo de cachaça que enche enquanto você não fuma">
      <defs>
        <filter id="giz" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" />
        </filter>
        <clipPath id="copo"><path d={`M133 ${T} L152 ${B - 2} Q200 ${B + 5} 248 ${B - 2} L267 ${T}Z`} /></clipPath>
      </defs>
      <g filter="url(#giz)">
        <g clipPath="url(#copo)">
          <rect x="100" y={lvl} width="200" height={B - lvl + 10} fill="var(--gold)" opacity=".82" />
          <g stroke="#ffd98a" strokeWidth="2" opacity=".5">{hatch.map((d) => <path key={d} d={d} />)}</g>
          <path d={`M${xl(lvl)} ${lvl} Q200 ${lvl - 6} ${xr(lvl)} ${lvl}`} stroke="#fff3cf" strokeWidth="3" fill="none" />
          <g fill="none" stroke="#fff3cf" strokeWidth="1.6" opacity=".8">
            {bubbles.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}
          </g>
        </g>
        <path d={glass} fill="none" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        <ellipse cx="200" cy={T} rx="70" ry="7" fill="none" stroke="var(--ink)" strokeWidth="3" />
        <path d="M132 104 L268 104 M134 122 L266 122" stroke="var(--ink)" strokeWidth="2.4" fill="none" />
        <g stroke="var(--ink)" strokeWidth="1.6" opacity=".55" fill="none">{facets.map((d) => <path key={d} d={d} />)}</g>
        <path d={`M40 ${B + 12} C 140 ${B + 8} 260 ${B + 15} 370 ${B + 10}`} stroke="var(--mut)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d={arrow} stroke="var(--ink)" strokeWidth="2.6" fill="none" strokeLinecap="round" opacity=".85" />
      </g>
      <text x={full ? 316 : 312} y={ty} fill="var(--ink)" fontFamily="Caveat Brush,cursive" fontSize="26" transform={`rotate(-6 330 ${full ? 52 : lvl - 62})`}>
        {full ? 'cheio!' : `${Math.round(g * 100)}%`}
      </text>
      <text x="44" y={B + 36} fill="var(--mut)" fontFamily="Caveat Brush,cursive" fontSize="22">
        {full ? 'saúde! você mereceu' : 'o copo enche enquanto você não fuma'}
      </text>
    </svg>
  );
}

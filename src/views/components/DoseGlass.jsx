const CUP = 'M8 6 h40 l-5 50 h-30z';

export default function DoseGlass({ state }) {
  if (state === 'full') return (
    <svg viewBox="0 0 56 62" role="img" aria-label="Dose ganha">
      <path d={CUP} fill="var(--bg)" stroke="var(--gold)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M11 16 h34 l-4 38 h-26z" fill="var(--gold)" />
      <path d="M11 16 h34" stroke="#ffe3a3" strokeWidth="3" />
      <path d="M15 22 l3 28" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
  if (state === 'used') return (
    <svg viewBox="0 0 56 62" role="img" aria-label="Dose já tomada">
      <path d={CUP} fill="var(--bg)" stroke="var(--gold2)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M15 50 h26 l-1 4 h-24z" fill="var(--gold2)" opacity=".6" />
    </svg>
  );
  return (
    <svg viewBox="0 0 56 62" role="img" aria-label="Dose ainda não ganha">
      <path d={CUP} fill="none" stroke="var(--line)" strokeWidth="3" strokeDasharray="5 4" strokeLinejoin="round" />
    </svg>
  );
}

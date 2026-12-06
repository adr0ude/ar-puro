import { milestoneProgress } from '../../models/milestones.js';

export default function Timeline({ ms }) {
  return (
    <section className="band" style={{ paddingTop: 0 }}><div className="wrap">
      <h2>Seu corpo se recuperando</h2>
      <ul className="tl">
        {milestoneProgress(ms).map((m) => (
          <li key={m.label} className={m.ok ? 'ok' : ''}>
            <span className="t">{m.label}</span>
            <div>
              {m.text}
              {!m.ok && m.progress > 0 && <div className="bar"><i style={{ width: `${(m.progress * 100).toFixed(1)}%` }} /></div>}
            </div>
          </li>
        ))}
      </ul>
      <p className="note">Marcos de recuperação mais citados pela OMS e pelo CDC. Cada corpo tem seu ritmo.</p>
    </div></section>
  );
}

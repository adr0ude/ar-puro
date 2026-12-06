import { pad } from '../../models/time.js';

export default function Clock({ stats }) {
  const cells = [[stats.days, 'dias'], [pad(stats.hours), 'horas'], [pad(stats.minutes), 'min'], [pad(stats.seconds), 'seg']];
  return (
    <div className="clock">
      {cells.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}
    </div>
  );
}

import { brl } from '../../models/time.js';

export default function GainsSection({ stats }) {
  const rows = [
    [brl(stats.money), 'economizados'],
    [Math.floor(stats.avoided).toLocaleString('pt-BR'), 'cigarros não fumados'],
    [`${stats.lifeHours} h`, 'de vida a mais (est.)'],
    [stats.wins, 'fissuras vencidas'],
  ];
  return (
    <section className="band"><div className="wrap">
      <h2>O que você já ganhou</h2>
      <div className="cards">
        {rows.map(([b, s]) => <div className="card" key={s}><b>{b}</b><span>{s}</span></div>)}
      </div>
    </div></section>
  );
}

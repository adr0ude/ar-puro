import { GAMES } from '../../models/quitModel.js';

export default function CravingHistory({ records }) {
  const cravings = records.filter((r) => r.type === 'craving').slice(-8).reverse();
  if (!cravings.length) return (
    <p className="empty">Quando bater a vontade, aperte "Tô com vontade agora". Cada fissura vencida aparece aqui, e com o tempo você vai ver em que horários ela costuma aparecer.</p>
  );
  return (
    <ul className="hist">
      {cravings.map((w) => (
        <li key={w.id}>
          <span>{w.ok ? 'Venceu' : 'Jogou'} com {GAMES[w.game] || 'um jogo'}</span>
          <span className="when">{new Date(w.t).toLocaleString('pt-BR', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span>
        </li>
      ))}
    </ul>
  );
}

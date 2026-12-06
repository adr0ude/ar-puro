import GameTop from './GameTop.jsx';

export default function GamePicker({ onPlay, onExit }) {
  return (
    <>
      <GameTop title="Respira. Escolha um jogo:" onExit={onExit} />
      <p className="note">A vontade de fumar dura de 3 a 5 minutos. Ocupe a cabeça até ela passar.</p>
      <div className="picks">
        <button className="pick" onClick={() => onPlay('b')}>
          <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="none" stroke="var(--leaf)" strokeWidth="4" strokeDasharray="6 5" /><circle cx="32" cy="32" r="16" fill="var(--leaf)" /></svg>
          <h3>Segura a Onda</h3><span>Respiração guiada. Segure para inspirar, solte para expirar. 3 minutos.</span>
        </button>
        <button className="pick" onClick={() => onPlay('l')}>
          <svg viewBox="0 0 64 64"><path d="M30 14 C22 12 10 20 8 38 C6 52 12 56 20 56 C28 56 30 50 30 44Z" fill="#f08a96" /><path d="M34 14 C42 12 54 20 56 38 C58 52 52 56 44 56 C36 56 34 50 34 44Z" fill="#f08a96" /><rect x="30" y="4" width="4" height="16" rx="2" fill="#e07080" /><circle cx="18" cy="40" r="6" fill="#6b6f72" opacity=".7" /><circle cx="46" cy="34" r="7" fill="#6b6f72" opacity=".7" /></svg>
          <h3>Pulmão Limpo</h3><span>Esfregue o pulmão até tirar toda a fuligem. 3 rodadas.</span>
        </button>
        <button className="pick" onClick={() => onPlay('a')}>
          <svg viewBox="0 0 64 64"><rect x="6" y="27" width="12" height="10" fill="#e2a35a" /><rect x="18" y="27" width="30" height="10" fill="#fbfbf7" stroke="#ddd" /><rect x="48" y="27" width="8" height="10" rx="3" fill="#ff5a3c" /><circle cx="58" cy="20" r="5" fill="#9aa7ad" opacity=".6" /></svg>
          <h3>Apaga o Cigarro</h3><span>Toque nos cigarros antes que queimem até o fim. 90 segundos.</span>
        </button>
      </div>
    </>
  );
}

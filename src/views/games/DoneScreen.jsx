import GameTop from './GameTop.jsx';

export default function DoneScreen({ result, onAnswer, onExit }) {
  const { text, extra, minutes } = result;
  return (
    <>
      <GameTop title="Muito bem!" onExit={onExit} />
      <div className="done">
        <div className="big">{text}</div>
        {extra && <p className="stage" style={{ margin: 0, maxWidth: 'none' }}>{extra}</p>}
        <p>Você ficou {minutes} {minutes > 1 ? 'minutos' : 'minuto'} ocupado longe do cigarro.</p>
        <h3>A vontade passou?</h3>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="pri" onClick={() => onAnswer(true)}>Passou!</button>
          <button className="ghost" onClick={() => onAnswer(false)}>Ainda não, outro jogo</button>
        </div>
      </div>
    </>
  );
}

import GamePicker from './GamePicker.jsx';
import BreathGame from './BreathGame.jsx';
import ApagaGame from './ApagaGame.jsx';
import LimpoGame from './LimpoGame.jsx';
import DoneScreen from './DoneScreen.jsx';

export default function GameOverlay({ games }) {
  const { screen, round, result, close, play, restart, finish, answer } = games;
  if (!screen) return null;
  let body;
  if (screen === 'pick') body = <GamePicker onPlay={play} onExit={close} />;
  else if (screen === 'b') body = <BreathGame key={round} onDone={finish} onExit={close} />;
  else if (screen === 'a') body = <ApagaGame key={round} onDone={finish} onRestart={restart} onExit={close} />;
  else if (screen === 'l') body = <LimpoGame key={round} onDone={finish} onExit={close} />;
  else if (screen === 'done') body = <DoneScreen result={result} onAnswer={answer} onExit={close} />;
  return <div className="ov on"><div className="ovin">{body}</div></div>;
}

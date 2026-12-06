import Clock from './Clock.jsx';
import GlassScene from './GlassScene.jsx';
import SetupBox from './SetupBox.jsx';
import { nextMilestone } from '../../models/milestones.js';

export default function Hero({ state, stats, actions, onSOS, sceneRef }) {
  const next = nextMilestone(stats.ms);
  const stage = next
    ? `Próximo marco: ${next[1]}. ${stats.days >= 30 ? 'Copo cheio. Saúde!' : 'O copo enche com 1 mês.'}`
    : 'Você passou por todos os marcos. Que orgulho!';
  return (
    <header className="band hero">
      <div className="wrap hgrid">
        <div>
          <p className="kicker">Boteco Ar Puro · hoje tem</p>
          <h1>Pense na dose de serrana!</h1>
          <p className="sub">Não vacile!</p>
          {state.quit && (
            <>
              <p className="lead">Tempo longe do cigarro:</p>
              <Clock stats={stats} />
              <p className="stage">{stage}</p>
            </>
          )}
          <button className="sos" onClick={onSOS}>
            <span><span className="t">Tô com vontade agora</span><small>3 minutos de jogo. A fissura passa.</small></span>
            <span className="arr" aria-hidden="true">→</span>
          </button>
          <SetupBox state={state} actions={actions} />
        </div>
        <div className="scene" ref={sceneRef}><GlassScene ms={stats.ms} /></div>
      </div>
    </header>
  );
}

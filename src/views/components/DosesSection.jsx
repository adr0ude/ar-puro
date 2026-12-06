import DoseGlass from './DoseGlass.jsx';
import Snd from '../../services/sound.js';
import { CAP, WEEKDAYS, week, bottle } from '../../models/doses.js';

const MARK = { won: '✓', smoked: 'fumou', today: 'hoje', future: '', before: '–' };
const RULE = `Cada dia sem fumar, de domingo a sábado, vira uma dose. O dia conta quando termina, à meia-noite. A garrafa guarda no máximo ${CAP} doses.`;

function Days({ days }) {
  return (
    <div className="days">
      {days.map((d) => <div key={d.l} className={d.s}><b>{d.l}</b>{MARK[d.s]}</div>)}
    </div>
  );
}

const Glasses = ({ used = 0, full = 0 }) => (
  <div className="glasses">
    {Array.from({ length: CAP }, (_, i) => <DoseGlass key={i} state={i < full ? 'full' : i < full + used ? 'used' : 'locked'} />)}
  </div>
);

function Locked({ state, actions }) {
  let msg, btn = null;
  if (state.adult === false) {
    msg = 'As doses de cachaça são só para maiores de 18 anos.';
    btn = <button className="ghost" onClick={actions.enableDoses}>Na verdade tenho 18+</button>;
  } else if (state.adult !== true) msg = 'Responda "Tenho 18+" lá em cima para liberar as doses.';
  else if (!state.doses) {
    msg = 'Você desligou as doses de cachaça.';
    btn = <button className="pri" onClick={actions.enableDoses}>Ligar as doses</button>;
  } else msg = 'Aperte "Parei agora" lá em cima e cada dia sem fumar, de domingo a sábado, vira uma dose de cachaça.';
  return (
    <>
      <div>
        <h2>Doses de cachaça</h2>
        <div className="big">Garrafa vazia</div>
        <p className="note">{msg} A garrafa guarda no máximo {CAP} doses.</p>
        {btn && <div className="row" style={{ marginTop: 12 }}>{btn}</div>}
        <Days days={WEEKDAYS.map((l) => ({ l, s: 'future' }))} />
      </div>
      <Glasses />
    </>
  );
}

function Open({ state, now, actions }) {
  const w = week(state, now);
  const { balance, takenToday } = bottle(state, now);
  const msg = balance >= CAP ? `Garrafa cheia: você já guardou o máximo de ${CAP} doses.`
    : w.todayOpen ? 'Termine o dia de hoje sem fumar e amanhã ele vira mais uma dose.'
    : '';
  return (
    <>
      <div>
        <h2>Doses de cachaça</h2>
        <div className="big">{balance ? `${balance} ${balance === 1 ? 'dose' : 'doses'} na garrafa` : 'Garrafa vazia'}</div>
        <p className="note">{msg} {RULE}</p>
        <div className="row" style={{ marginTop: 12 }}>
          <button className="pri" disabled={!balance} onClick={() => { Snd.clink(); actions.takeDose(); }}>Tomei uma dose</button>
          {takenToday > 0 && <button className="ghost" onClick={actions.untakeDose}>Desfazer</button>}
        </div>
        <Days days={w.days} />
        <p className="note">Esta semana: {w.clean} {w.clean === 1 ? 'dia limpo' : 'dias limpos'}{takenToday ? ` · ${takenToday} ${takenToday === 1 ? 'dose tomada' : 'doses tomadas'} hoje` : ''}.</p>
        {balance > 0 && <div className="tip"><b>Bebida chama cigarro.</b> Se a vontade bater no bar, aperte "Tô com vontade agora". Beba água entre as doses e, se beber, não dirija.</div>}
      </div>
      <Glasses full={balance} used={Math.min(takenToday, CAP - balance)} />
    </>
  );
}

export default function DosesSection({ state, now, actions }) {
  const locked = state.adult !== true || !state.doses || !state.quit;
  return (
    <section className="band"><div className="wrap"><div className="doses">
      {locked ? <Locked state={state} actions={actions} /> : <Open state={state} now={now} actions={actions} />}
    </div></div></section>
  );
}

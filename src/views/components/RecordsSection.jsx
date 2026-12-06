import { useMemo, useRef, useState } from 'react';
import { GAMES, relapseCount } from '../../models/quitModel.js';
import { fmtDuration } from '../../models/time.js';

const FILTERS = [
  ['all', 'Tudo'],
  ['craving', 'Fissuras'],
  ['relapse', 'Recaídas'],
  ['dose', 'Doses'],
  ['start', 'Começos'],
];

function describe(r) {
  switch (r.type) {
    case 'craving': return [r.ok ? 'Fissura vencida' : 'Fissura (jogou mais)', GAMES[r.game] || 'jogo'];
    case 'relapse': return ['Recaída', r.streak ? `depois de ${fmtDuration(r.streak)} sem fumar` : ''];
    case 'dose': return ['Dose tomada', 'recompensa por dia sem fumar'];
    case 'start': return ['Parou de fumar', 'contador iniciado'];
    default: return [r.type, ''];
  }
}

const PAGE = 20;

export default function RecordsSection({ state, persistent, actions }) {
  const [filter, setFilter] = useState('all');
  const [limit, setLimit] = useState(PAGE);
  const [msg, setMsg] = useState('');
  const fileRef = useRef(null);

  const list = useMemo(() => {
    const rs = filter === 'all' ? state.records : state.records.filter((r) => r.type === filter);
    return [...rs].reverse();
  }, [state.records, filter]);

  const counts = useMemo(() => ({
    craving: state.records.filter((r) => r.type === 'craving').length,
    relapse: relapseCount(state),
    dose: state.records.filter((r) => r.type === 'dose').length,
  }), [state]);

  const onImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!window.confirm('Importar este backup vai substituir os dados atuais deste aparelho. Continuar?')) return;
    try { await actions.importBackup(file); setMsg('Backup importado!'); }
    catch (err) { setMsg(err.message || 'Não foi possível ler o arquivo.'); }
  };

  return (
    <section className="band" style={{ paddingTop: 0 }}><div className="wrap">
      <h2>Registros</h2>
      <p className="note recsum">
        {state.records.length} registros guardados · {counts.craving} fissuras · {counts.relapse} recaídas · {counts.dose} doses.{' '}
        {persistent ? 'Armazenamento persistente ativado: o navegador não apaga estes dados sozinho.' : 'Os dados ficam salvos neste aparelho.'}
      </p>
      <div className="filters" role="tablist">
        {FILTERS.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={filter === k} className={filter === k ? 'chip on' : 'chip'} onClick={() => { setFilter(k); setLimit(PAGE); }}>{l}</button>
        ))}
      </div>
      {list.length ? (
        <ul className="hist recs">
          {list.slice(0, limit).map((r) => {
            const [title, detail] = describe(r);
            return (
              <li key={r.id} className={`rec-${r.type}`}>
                <span><b>{title}</b>{detail && <small> · {detail}</small>}</span>
                <span className="when">{new Date(r.t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
              </li>
            );
          })}
        </ul>
      ) : <p className="empty">Nenhum registro aqui ainda.</p>}
      {list.length > limit && <button className="ghost more" onClick={() => setLimit((l) => l + PAGE)}>Ver mais ({list.length - limit})</button>}
      <div className="row backup">
        <button className="ghost" onClick={actions.exportBackup}>Baixar backup</button>
        <button className="ghost" onClick={() => fileRef.current?.click()}>Importar backup</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImport} />
        <span className="note">{msg || 'Use o backup para levar seus registros para outro aparelho.'}</span>
      </div>
    </div></section>
  );
}

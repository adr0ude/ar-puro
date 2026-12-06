import { useEffect, useState } from 'react';
import { toLocalInput } from '../../models/time.js';

const fromState = (st) => ({
  quit: st.quit ? toLocalInput(st.quit) : '',
  perDay: st.perDay, perPack: st.perPack, price: st.price, doses: !!st.doses,
});

export default function SettingsForm({ state, onSave }) {
  const [form, setForm] = useState(() => fromState(state));
  const [saved, setSaved] = useState(false);

  // o estado mudou por outro caminho (início, recaída, outra aba): atualiza o formulário
  useEffect(() => { setForm(fromState(state)); }, [state.quit, state.perDay, state.perPack, state.price, state.doses, state.adult]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!saved) return undefined;
    const id = setTimeout(() => setSaved(false), 2000);
    return () => clearTimeout(id);
  }, [saved]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    onSave({
      quit: form.quit ? new Date(form.quit).getTime() : null,
      perDay: +form.perDay, perPack: +form.perPack, price: +form.price, doses: form.doses,
    });
    setSaved(true);
  };

  return (
    <form onSubmit={submit}>
      <label>Parei em<input type="datetime-local" value={form.quit} onChange={set('quit')} required /></label>
      <div className="row">
        <label style={{ flex: 1 }}>Cigarros por dia<input type="number" min="1" max="100" value={form.perDay} onChange={set('perDay')} required /></label>
        <label style={{ flex: 1 }}>Cigarros no maço<input type="number" min="1" max="60" value={form.perPack} onChange={set('perPack')} required /></label>
      </div>
      <label>Preço do maço (R$)<input type="number" min="0" step="0.01" value={form.price} onChange={set('price')} required /></label>
      {state.adult === true && (
        <label className="chk"><input type="checkbox" checked={form.doses} onChange={set('doses')} />Ganhar doses de cachaça pelos dias sem fumar</label>
      )}
      <div className="row"><button className="pri" type="submit">Salvar</button><span className="note">{saved ? 'Salvo!' : ''}</span></div>
    </form>
  );
}

import { useState } from 'react';

function AgeGate({ onAnswer }) {
  return (
    <div className="setup">
      <h3>Recompensa de cachaça</h3>
      <p className="note">Aqui cada dia sem fumar, de domingo a sábado, vira uma dose de cachaça. Isso é só para maiores de idade.</p>
      <p style={{ margin: '12px 0', fontWeight: 800 }}>Você tem 18 anos ou mais?</p>
      <div className="row">
        <button className="pri" onClick={() => onAnswer(true)}>Tenho 18+</button>
        <button className="ghost" onClick={() => onAnswer(false)}>Não tenho</button>
      </div>
      <p className="note" style={{ marginTop: 10 }}>Não bebe? Responda e depois desligue as doses em "Seus dados".</p>
    </div>
  );
}

function FirstSetup({ state, onStart }) {
  const [perDay, setPerDay] = useState(state.perDay);
  const [price, setPrice] = useState(state.price);
  return (
    <div className="setup">
      <h3>Vamos começar</h3>
      <p className="note">Responda 2 perguntas para calcular o que você ganha.</p>
      <form onSubmit={(e) => { e.preventDefault(); onStart({ perDay: +perDay, price: +price }); }}>
        <label>Cigarros por dia<input type="number" min="1" value={perDay} onChange={(e) => setPerDay(e.target.value)} required /></label>
        <label>Preço do maço (R$)<input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required /></label>
        <button className="pri" type="submit">Parei agora</button>
      </form>
    </div>
  );
}

export default function SetupBox({ state, actions }) {
  if (state.adult === null) return <AgeGate onAnswer={actions.setAdult} />;
  if (!state.quit) return <FirstSetup state={state} onStart={actions.start} />;
  return null;
}

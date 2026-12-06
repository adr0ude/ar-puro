import { useState } from 'react';
import Snd from '../../services/sound.js';
import { dosesOn } from '../../models/doses.js';

export default function RelapseBox({ state, onRelapse }) {
  const [mode, setMode] = useState('idle'); // idle | confirm | done
  const lose = dosesOn(state)
    ? ' Hoje não vai valer dose, mas as doses que já estão na garrafa continuam lá.' : '';
  return (
    <div className="relapse">
      <h3>Escorregou?</h3>
      <p className="note">Registre aqui. O contador recomeça, mas nada do que você já conquistou se perde.</p>
      <div className="row">
        {mode === 'confirm' ? (
          <>
            <span>O contador recomeça agora.{lose} Seu histórico continua.</span>
            <button className="pri" onClick={() => { Snd.thud(); onRelapse(); setMode('done'); }}>Sim, registrar</button>
            <button className="ghost" onClick={() => setMode('idle')}>Cancelar</button>
          </>
        ) : (
          <button className="ghost" onClick={() => setMode('confirm')}>Fumei um cigarro</button>
        )}
        {mode === 'done' && <p className="note">Recaída faz parte. O importante é recomeçar, e você já recomeçou.</p>}
      </div>
    </div>
  );
}

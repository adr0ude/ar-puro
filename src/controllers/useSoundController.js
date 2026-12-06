import { useCallback, useEffect, useState } from 'react';
import Snd from '../services/sound.js';

const labelOf = () => (Snd.on ? (Snd.started ? '♪ som ligado' : '♪ toque pra ouvir o pagode') : '♪ som desligado');

/** Liga o áudio no primeiro toque (exigência dos navegadores) e dá o clique em todo botão. */
export function useSoundController() {
  const [label, setLabel] = useState(labelOf);
  const refresh = useCallback(() => setLabel(labelOf()), []);

  useEffect(() => {
    const unlock = (e) => {
      if (e.target.closest?.('.som')) return;
      if (Snd.on && !Snd.started) { Snd.unlock(); refresh(); }
    };
    const click = (e) => {
      const b = e.target.closest?.('button');
      if (b && !b.classList.contains('som') && !b.classList.contains('cig')) Snd.click();
    };
    document.addEventListener('pointerdown', unlock, true);
    document.addEventListener('keydown', unlock, true);
    document.addEventListener('click', click, true);
    return () => {
      document.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('keydown', unlock, true);
      document.removeEventListener('click', click, true);
    };
  }, [refresh]);

  const toggle = useCallback(() => {
    if (Snd.on && !Snd.started) Snd.unlock();
    else Snd.toggle();
    refresh();
  }, [refresh]);

  return { label, pressed: Snd.on, toggle };
}

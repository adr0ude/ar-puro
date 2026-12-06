import { useCallback, useEffect, useRef, useState } from 'react';
import Snd from '../services/sound.js';

/**
 * Controller dos jogos de fissura: qual tela está aberta, quanto tempo passou
 * e o registro do resultado ("a vontade passou?").
 */
export function useGameController(onRecord) {
  const [screen, setScreen] = useState(null); // null | 'pick' | 'b' | 'a' | 'l' | 'done'
  const [round, setRound] = useState(0); // muda para reiniciar um jogo
  const [result, setResult] = useState(null);
  const startedAt = useRef(0);
  const game = useRef('');

  const open = useCallback(() => { startedAt.current = Date.now(); setScreen('pick'); }, []);
  const close = useCallback(() => setScreen(null), []);
  const pick = useCallback(() => setScreen('pick'), []);
  const play = useCallback((g) => { game.current = g; setRound((r) => r + 1); setScreen(g); }, []);
  const restart = useCallback(() => setRound((r) => r + 1), []);
  const finish = useCallback((text, extra = '') => {
    Snd.win();
    const minutes = Math.max(1, Math.round((Date.now() - startedAt.current) / 6e4));
    setResult({ text, extra, minutes });
    setScreen('done');
  }, []);
  const answer = useCallback((ok) => {
    onRecord(game.current, ok);
    if (ok) setScreen(null); else setScreen('pick');
  }, [onRecord]);

  useEffect(() => {
    if (!screen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setScreen(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [screen]);

  return { screen, round, result, open, close, pick, play, restart, finish, answer };
}

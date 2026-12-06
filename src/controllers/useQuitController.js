import { useCallback, useEffect, useMemo, useState } from 'react';
import * as Model from '../models/quitModel.js';
import { loadState, saveState, requestPersistence, downloadBackup, readBackup, LS_KEY } from '../models/storage.js';

/**
 * Controller principal: carrega o estado salvo, expõe as ações da interface e
 * persiste cada mudança. As views só falam com este hook, nunca com o storage.
 */
export function useQuitController() {
  const [state, setState] = useState(null);
  const [persistent, setPersistent] = useState(false);

  useEffect(() => {
    let alive = true;
    loadState().then((raw) => {
      if (!alive) return;
      const st = Model.normalize(raw);
      setState(st);
      if (raw) saveState(st); // grava já no formato novo (migração da v1)
    });
    requestPersistence().then((ok) => alive && setPersistent(ok));

    // outra aba salvou: acompanha sem regravar
    const onStorage = (e) => {
      if (e.key !== LS_KEY || !e.newValue) return;
      try { setState(Model.normalize(JSON.parse(e.newValue))); } catch { /* ignora */ }
    };
    window.addEventListener('storage', onStorage);
    return () => { alive = false; window.removeEventListener('storage', onStorage); };
  }, []);

  const apply = useCallback((fn) => {
    setState((prev) => {
      const next = fn(prev);
      if (next !== prev) saveState(next);
      return next;
    });
  }, []);

  const actions = useMemo(() => ({
    setAdult: (v) => apply((s) => Model.setAdult(s, v)),
    enableDoses: () => apply(Model.enableDoses),
    start: (data) => apply((s) => Model.start(s, data)),
    saveSettings: (data) => apply((s) => Model.saveSettings(s, data)),
    relapse: () => apply(Model.relapse),
    takeDose: () => apply(Model.takeDose),
    untakeDose: () => apply(Model.untakeDose),
    recordCraving: (game, ok) => apply((s) => Model.recordCraving(s, game, ok)),
    exportBackup: () => setState((s) => { downloadBackup(s); return s; }),
    importBackup: async (file) => {
      const raw = await readBackup(file);
      apply(() => Model.normalize(raw));
    },
  }), [apply]);

  return { state, persistent, actions };
}

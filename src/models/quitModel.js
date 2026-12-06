import { dayKey } from './time.js';

/*
 * Model principal: o estado de quem está parando de fumar e todas as transições dele.
 * Funções puras: recebem o estado e devolvem um estado novo. Quem persiste é o storage,
 * quem chama é o controller.
 *
 * records: histórico completo e permanente (nada é cortado ou apagado):
 *   { id, t, type: 'start' }
 *   { id, t, type: 'craving', game: 'b'|'a'|'l', ok: boolean }
 *   { id, t, type: 'relapse', streak: ms }
 *   { id, t, type: 'dose' }
 */
export const SCHEMA = 2;

export const GAMES = { b: 'Respiração', a: 'Apaga o Cigarro', l: 'Pulmão Limpo' };

export const createDefault = () => ({
  schema: SCHEMA,
  quit: null,
  since: null,
  perDay: 20,
  perPack: 20,
  price: 12,
  adult: null,
  doses: true,
  smoked: [],
  taken: {},
  records: [],
  legacyRelapses: 0,
});

const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const withRecord = (st, rec) => ({ ...st, records: [...st.records, { id: rid(), t: Date.now(), ...rec }] });

/** Aceita qualquer versão salva (inclusive a v1 do site antigo) e devolve o formato atual. */
export function normalize(raw) {
  if (!raw || typeof raw !== 'object') return createDefault();
  const st = { ...createDefault(), ...raw };
  if (st.since == null) st.since = st.quit;
  st.smoked = Array.isArray(st.smoked) ? st.smoked : [];
  st.taken = st.taken && typeof st.taken === 'object' ? st.taken : {};
  st.records = Array.isArray(st.records) ? [...st.records] : [];

  // v1: fissuras ficavam em `wins` e recaídas eram só um número
  if (Array.isArray(raw.wins)) {
    for (const w of raw.wins) st.records.push({ id: rid(), t: w.t, type: 'craving', game: w.g, ok: !!w.ok });
  }
  if (typeof raw.relapses === 'number') st.legacyRelapses = (st.legacyRelapses || 0) + raw.relapses;
  delete st.wins;
  delete st.relapses;
  delete st.savedAt;

  st.records.sort((a, b) => a.t - b.t);
  st.schema = SCHEMA;
  return st;
}

export const setAdult = (st, adult) => ({ ...st, adult, doses: adult });

export const enableDoses = (st) => ({ ...st, adult: true, doses: true });

export function start(st, { perDay, price }) {
  const now = Date.now();
  return withRecord({ ...st, perDay, price, quit: now, since: now }, { type: 'start' });
}

export function saveSettings(st, { quit, perDay, perPack, price, doses }) {
  const next = { ...st, perDay, perPack, price };
  if (quit != null && !Number.isNaN(quit)) {
    next.quit = Math.min(quit, Date.now());
    next.since = next.quit;
  }
  if (st.adult === true) next.doses = doses;
  return next;
}

export function relapse(st) {
  const now = Date.now();
  const k = dayKey(now);
  const smoked = st.smoked.includes(k) ? st.smoked : [...st.smoked, k];
  const streak = st.quit ? now - st.quit : 0;
  return withRecord({ ...st, smoked, quit: now }, { type: 'relapse', streak });
}

export const takeDose = (st) => withRecord(st, { type: 'dose' });

/** Desfaz a última dose, se ela foi tomada hoje. */
export function untakeDose(st) {
  const idx = st.records.findLastIndex((r) => r.type === 'dose');
  if (idx < 0 || dayKey(st.records[idx].t) !== dayKey(Date.now())) return st;
  return { ...st, records: st.records.filter((_, i) => i !== idx) };
}

export const recordCraving = (st, game, ok) => withRecord(st, { type: 'craving', game, ok });

export const relapseCount = (st) => st.records.filter((r) => r.type === 'relapse').length + (st.legacyRelapses || 0);

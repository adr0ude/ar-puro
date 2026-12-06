import { dayKey } from './time.js';

/*
 * Regra da recompensa: todo dia sem fumar, de domingo a sábado, vale 1 dose de cachaça.
 * O dia só conta quando termina (à meia-noite). As doses ganhas vão para a "garrafa"
 * e podem ser tomadas em qualquer dia; a garrafa guarda no máximo CAP doses.
 */
export const CAP = 7;
export const WEEKDAYS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

export const dosesOn = (st) => st.adult === true && st.doses;

const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function statusOf(st, k, today, since) {
  if (st.smoked.includes(k)) return 'smoked';
  if (k > today) return 'future';
  if (!since || k < since) return 'before';
  return k === today ? 'today' : 'won';
}

/** Semana atual, de domingo a sábado, com o estado de cada dia. */
export function week(st, now) {
  const n = new Date(now);
  const sun = addDays(n, -n.getDay());
  const today = dayKey(now), since = st.since ? dayKey(st.since) : null;
  const days = WEEKDAYS.map((l, i) => {
    const k = dayKey(addDays(sun, i));
    return { l, k, s: statusOf(st, k, today, since) };
  });
  return { key: dayKey(sun), days, clean: days.filter((d) => d.s === 'won').length, todayOpen: days.some((d) => d.s === 'today') };
}

/**
 * Saldo da garrafa: percorre os dias desde o começo, creditando 1 dose por dia limpo
 * (no fim do dia, com teto CAP) e descontando as doses tomadas, na ordem em que aconteceram.
 */
export function bottle(st, now) {
  const today = dayKey(now);
  const doses = st.records.filter((r) => r.type === 'dose');
  const takenToday = doses.filter((r) => dayKey(r.t) === today).length;
  if (!st.since) return { balance: 0, takenToday, earnedTotal: 0 };

  const takenOn = {};
  for (const r of doses) { const k = dayKey(r.t); takenOn[k] = (takenOn[k] || 0) + 1; }
  const since = dayKey(st.since);
  const smoked = new Set(st.smoked);
  let balance = 0, earnedTotal = 0;
  const start = new Date(st.since);
  for (let d = new Date(start.getFullYear(), start.getMonth(), start.getDate()); ; d = addDays(d, 1)) {
    const k = dayKey(d);
    balance = Math.max(0, balance - (takenOn[k] || 0));
    if (k >= today) break;
    if (k >= since && !smoked.has(k)) { balance = Math.min(CAP, balance + 1); earnedTotal++; }
  }
  return { balance, takenToday, earnedTotal };
}

// Utilidades de tempo e formatação usadas pelos models e pelas views.
export const MS = { min: 6e4, h: 36e5, d: 864e5 };

export const pad = (n) => String(n).padStart(2, '0');

export const toLocalInput = (t) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const dayKey = (t) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const brl = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const fmtDuration = (ms) => {
  const d = Math.floor(ms / MS.d), h = Math.floor((ms % MS.d) / MS.h), m = Math.floor((ms % MS.h) / MS.min);
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}min`;
  return `${m} min`;
};

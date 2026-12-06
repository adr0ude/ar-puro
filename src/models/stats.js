import { MS } from './time.js';

// Ganhos calculados a partir do estado e do instante atual.
export function computeStats(st, now) {
  const ms = st.quit ? Math.max(0, now - st.quit) : 0;
  const avoided = st.quit ? (ms / MS.d) * st.perDay : 0;
  const money = (avoided * st.price) / st.perPack;
  const wins = st.records.filter((r) => r.type === 'craving' && r.ok).length;
  return {
    ms,
    days: Math.floor(ms / MS.d),
    hours: Math.floor((ms % MS.d) / MS.h),
    minutes: Math.floor((ms % MS.h) / MS.min),
    seconds: Math.floor((ms % MS.min) / 1000),
    avoided,
    money,
    lifeHours: Math.floor((avoided * 11) / 60),
    wins,
  };
}

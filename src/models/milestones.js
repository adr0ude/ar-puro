import { MS } from './time.js';

// Marcos de recuperação mais citados pela OMS e pelo CDC.
export const MILESTONES = [
  [20 * MS.min, '20 min', 'Frequência cardíaca e pressão começam a baixar.'],
  [12 * MS.h, '12 horas', 'O monóxido de carbono no sangue volta ao normal.'],
  [2 * MS.d, '2 dias', 'Olfato e paladar começam a melhorar.'],
  [3 * MS.d, '3 dias', 'A nicotina sai do corpo. É o pico da abstinência: aguenta firme!'],
  [14 * MS.d, '2 semanas', 'Circulação e função pulmonar melhoram.'],
  [30 * MS.d, '1 mês', 'Menos tosse e falta de ar; os cílios do pulmão se recuperam.'],
  [365 * MS.d, '1 ano', 'O risco de doença cardíaca cai para cerca da metade.'],
  [5 * 365 * MS.d, '5 anos', 'O risco de AVC se aproxima ao de quem nunca fumou.'],
  [10 * 365 * MS.d, '10 anos', 'O risco de câncer de pulmão cai para cerca da metade.'],
];

export const nextMilestone = (ms) => MILESTONES.find((x) => x[0] > ms);

export const milestoneProgress = (ms) =>
  MILESTONES.map(([t, label, text], i) => {
    const prev = i ? MILESTONES[i - 1][0] : 0;
    return { label, text, ok: ms >= t, progress: Math.max(0, Math.min(1, (ms - prev) / (t - prev))) };
  });

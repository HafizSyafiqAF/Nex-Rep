import { RoutineExercise, Unit } from '@/types';

const KG_TO_LBS = 2.2046226218;

export const uid = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const formatClock = (totalSeconds: number) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
};

export const formatShortDate = (ts: number) =>
  new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

export const kgToLbs = (kg: number) => kg * KG_TO_LBS;

export const toDisplayWeight = (kg: number, unit: Unit): number => {
  if (!Number.isFinite(kg)) return 0;
  if (unit === 'kg') return Math.round(kg * 10) / 10;
  return Math.round(kg * KG_TO_LBS * 10) / 10;
};

export const fromDisplayWeight = (value: number, unit: Unit): number => {
  if (!Number.isFinite(value)) return 0;
  if (unit === 'kg') return Math.round(value * 100) / 100;
  return Math.round((value / KG_TO_LBS) * 100) / 100;
};

/** Izinkan digit dan maks 1 pemisah desimal (`.` atau `,` untuk keyboard iOS lokal ID). */
export const sanitizeDecimalInput = (raw: string): string => {
  let seenSep = false;
  let out = '';
  for (const ch of raw) {
    if (ch >= '0' && ch <= '9') {
      out += ch;
    } else if ((ch === '.' || ch === ',') && !seenSep) {
      seenSep = true;
      out += ch;
    }
  }
  return out;
};

export const parseDecimalInput = (raw: string): number | null => {
  const normalized = sanitizeDecimalInput(raw).replace(',', '.');
  if (normalized === '' || normalized === '.') return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
};

export const formatWeight = (kg: number, unit: Unit): string => `${toDisplayWeight(kg, unit)} ${unit}`;

export const formatVolume = (kg: number, unit: Unit = 'kg') => {
  const value = unit === 'lbs' ? kg * KG_TO_LBS : kg;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}${unit === 'lbs' ? 'k' : 't'}`;
  return `${Math.round(value)}`;
};

export const startOfWeek = (date = new Date()) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? 6 : day - 1; // monday-first
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export const isThisWeek = (ts: number) => ts >= startOfWeek();

export const pct = (value: number, total: number) =>
  total <= 0 ? 0 : Math.round((value / total) * 100);

/** Estimasi durasi latihan (menit): ~3 mnt/set + 2 mnt transisi per gerakan. */
export const estimateTemplateMinutes = (exercises: Pick<RoutineExercise, 'targetSets'>[]): number => {
  if (!exercises.length) return 0;
  const totalSets = exercises.reduce((sum, e) => sum + Math.max(1, e.targetSets), 0);
  return totalSets * 3 + exercises.length * 2;
};

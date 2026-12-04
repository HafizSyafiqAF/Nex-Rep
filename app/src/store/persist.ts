import { Account, AppState, ProgramTemplate } from '@/types';
import { estimateTemplateMinutes } from '@/utils/format';

export const STATE_KEY_V1 = 'nexrep.state.v1';
export const STATE_KEY_V2 = 'nexrep.state.v2';

/** Migrasi field lama `logoWatermark: boolean` -> `logoUri: string | null` + default aman. */
export function migrateAccount(raw: unknown): Account | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = { ...(raw as Record<string, unknown>) };
  if (typeof record.id !== 'string' || typeof record.role !== 'string') return null;

  const logoUri =
    typeof record.logoUri === 'string' && record.logoUri.length > 0 ? record.logoUri : null;
  delete record.logoWatermark;

  return {
    ...(record as unknown as Account),
    unit: record.unit === 'lbs' ? 'lbs' : 'kg',
    hapticEnabled: record.hapticEnabled !== false,
    specialties: Array.isArray(record.specialties)
      ? record.specialties.filter((s): s is string => typeof s === 'string')
      : [],
    logoUri,
  };
}

function migrateTemplate(raw: unknown): ProgramTemplate | null {
  if (!raw || typeof raw !== 'object') return null;
  const t = raw as Record<string, unknown>;
  if (typeof t.id !== 'string' || typeof t.name !== 'string') return null;
  const exercises = Array.isArray(t.exercises) ? t.exercises : [];
  const estimatedMinutes =
    typeof t.estimatedMinutes === 'number' && Number.isFinite(t.estimatedMinutes)
      ? t.estimatedMinutes
      : estimateTemplateMinutes(exercises);
  return {
    id: t.id,
    name: t.name,
    focus: typeof t.focus === 'string' ? t.focus : 'Strength',
    exercises,
    weeks: typeof t.weeks === 'number' && t.weeks > 0 ? t.weeks : 8,
    assigned: typeof t.assigned === 'number' && t.assigned >= 0 ? t.assigned : 0,
    estimatedMinutes,
  };
}

/**
 * Migrasi state v1 (atau v2 parsial) menjadi AppState v2 yang valid.
 * Mengembalikan null bila struktur tidak valid/korup sehingga caller jatuh aman ke seed.
 */
export function migrateState(raw: unknown): AppState | null {
  try {
    if (!raw || typeof raw !== 'object') return null;
    const obj = raw as Record<string, unknown>;
    if (!Array.isArray(obj.routines)) return null;

    const templates = Array.isArray(obj.templates)
      ? obj.templates.map(migrateTemplate).filter((t): t is ProgramTemplate => t !== null)
      : [];

    return {
      hydrated: true,
      account: migrateAccount(obj.account),
      viewAsTrainee: Boolean(obj.viewAsTrainee),
      routines: obj.routines,
      sessions: Array.isArray(obj.sessions) ? obj.sessions : [],
      activeSession:
        obj.activeSession && typeof obj.activeSession === 'object'
          ? (obj.activeSession as AppState['activeSession'])
          : null,
      clients: Array.isArray(obj.clients) ? obj.clients : [],
      templates,
    };
  } catch {
    return null;
  }
}

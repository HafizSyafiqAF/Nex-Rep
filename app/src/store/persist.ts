import AsyncStorage from '@react-native-async-storage/async-storage';
import { Account, AppState } from '@/types';

const KEY = 'nexrep.state.v1';

/** Migrasi field lama `logoWatermark: boolean` -> `logoUri: string | null`. */
export function migrateAccount(raw: unknown): Account | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = { ...(raw as Record<string, unknown>) };
  const logoUri = typeof record.logoUri === 'string' && record.logoUri.length > 0 ? record.logoUri : null;
  delete record.logoWatermark;
  return { ...(record as unknown as Account), logoUri };
}

export async function loadState(): Promise<AppState | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.routines)) return null;
    return {
      ...parsed,
      account: migrateAccount(parsed.account),
      hydrated: true,
    };
  } catch {
    return null;
  }
}

export async function saveState(state: AppState) {
  try {
    const { hydrated: _hydrated, ...persistable } = state;
    await AsyncStorage.setItem(KEY, JSON.stringify(persistable));
  } catch {
    // offline-first: silently ignore write failures, in-memory state stays source of truth
  }
}

export async function clearState() {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {
    // noop
  }
}

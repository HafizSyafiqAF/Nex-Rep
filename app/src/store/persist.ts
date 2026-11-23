import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from '@/types';

const KEY = 'nexrep.state.v1';

export async function loadState(): Promise<AppState | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.routines)) return null;
    return { ...parsed, hydrated: true };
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

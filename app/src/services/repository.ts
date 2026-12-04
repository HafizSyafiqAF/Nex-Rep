import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Client, ProgramTemplate, Routine, Session } from '@/types';
import { migrateState, STATE_KEY_V1, STATE_KEY_V2 } from '@/store/persist';

export interface Repo {
  getState(): Promise<AppState | null>;
  saveState(state: AppState): Promise<void>;
  clearState(): Promise<void>;
  listClients(): Promise<Client[]>;
  listRoutines(): Promise<Routine[]>;
  listSessions(): Promise<Session[]>;
  listTemplates(): Promise<ProgramTemplate[]>;
}

export class LocalRepo implements Repo {
  async getState(): Promise<AppState | null> {
    try {
      const rawV2 = await AsyncStorage.getItem(STATE_KEY_V2);
      if (rawV2) {
        return migrateState(JSON.parse(rawV2));
      }

      const rawV1 = await AsyncStorage.getItem(STATE_KEY_V1);
      if (!rawV1) return null;

      const migrated = migrateState(JSON.parse(rawV1));
      if (!migrated) return null;

      await this.saveState(migrated);
      return migrated;
    } catch {
      return null;
    }
  }

  async saveState(state: AppState): Promise<void> {
    try {
      const { hydrated: _hydrated, ...persistable } = state;
      await AsyncStorage.setItem(STATE_KEY_V2, JSON.stringify(persistable));
    } catch {
      // offline-first: abaikan kegagalan tulis agar in-memory state tetap berjalan
    }
  }

  async clearState(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([STATE_KEY_V2, STATE_KEY_V1]);
    } catch {
      // noop
    }
  }

  async listClients(): Promise<Client[]> {
    return (await this.getState())?.clients ?? [];
  }

  async listRoutines(): Promise<Routine[]> {
    return (await this.getState())?.routines ?? [];
  }

  async listSessions(): Promise<Session[]> {
    return (await this.getState())?.sessions ?? [];
  }

  async listTemplates(): Promise<ProgramTemplate[]> {
    return (await this.getState())?.templates ?? [];
  }
}

export const localRepo: Repo = new LocalRepo();

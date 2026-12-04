jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { LocalRepo } from '@/services/repository';
import { migrateAccount, migrateState, STATE_KEY_V1, STATE_KEY_V2 } from '@/store/persist';
import { COACH_ACCOUNT, seedRoutines, seedSessions } from '@/store/seedAccounts';
import { CLIENTS } from '@/data/seed';

describe('persist & repository v1 -> v2 migration', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('memigrasi logoWatermark lama ke logoUri: null dan menghapus field usang', () => {
    const legacy = { ...COACH_ACCOUNT, logoWatermark: true } as Record<string, unknown>;
    delete legacy.logoUri;

    const migrated = migrateAccount(legacy);
    expect(migrated?.logoUri).toBeNull();
    expect('logoWatermark' in (migrated as unknown as Record<string, unknown>)).toBe(false);
  });

  it('mempertahankan logoUri valid yang sudah tersimpan', () => {
    const existing = { ...COACH_ACCOUNT, logoUri: 'data:image/jpeg;base64,XYZ' };
    const migrated = migrateAccount(existing);
    expect(migrated?.logoUri).toBe('data:image/jpeg;base64,XYZ');
  });

  it('memigrasi state v1 penuh ke v2 yang valid dan memulihkan template lama', () => {
    const legacyAccount = { ...COACH_ACCOUNT, logoWatermark: true } as Record<string, unknown>;
    delete legacyAccount.logoUri;

    const v1 = {
      account: legacyAccount,
      viewAsTrainee: false,
      routines: seedRoutines(),
      sessions: seedSessions(),
      activeSession: null,
      clients: CLIENTS,
      templates: [{ id: 'tpl-old', name: 'Old Plan', focus: 'Strength', exercises: 5, weeks: 6, assigned: 1 }],
    };

    const v2 = migrateState(v1);
    expect(v2).not.toBeNull();
    expect(v2?.hydrated).toBe(true);
    expect(v2?.account?.logoUri).toBeNull();
    expect(v2?.templates[0].exercises).toEqual([]);
    expect(v2?.templates[0].estimatedMinutes).toBe(0);
    expect(v2?.clients).toHaveLength(CLIENTS.length);
  });

  it('mengembalikan null dengan aman untuk data korup tanpa crash', () => {
    expect(migrateState(null)).toBeNull();
    expect(migrateState('corrupt')).toBeNull();
    expect(migrateState({ routines: 'bukan-array' })).toBeNull();
  });

  it('LocalRepo membaca key v1, memigrasi, lalu menyimpannya ke key v2', async () => {
    const repo = new LocalRepo();
    const v1Payload = {
      account: COACH_ACCOUNT,
      viewAsTrainee: false,
      routines: seedRoutines(),
      sessions: [],
      activeSession: null,
      clients: CLIENTS,
      templates: [],
    };
    await AsyncStorage.setItem(STATE_KEY_V1, JSON.stringify(v1Payload));

    const loaded = await repo.getState();
    expect(loaded?.clients).toHaveLength(CLIENTS.length);
    const savedV2 = await AsyncStorage.getItem(STATE_KEY_V2);
    expect(savedV2).not.toBeNull();

    expect(await repo.listClients()).toHaveLength(CLIENTS.length);
    await repo.clearState();
    expect(await AsyncStorage.getItem(STATE_KEY_V2)).toBeNull();
    expect(await AsyncStorage.getItem(STATE_KEY_V1)).toBeNull();
  });

  it('LocalRepo fallback ke null bila JSON di AsyncStorage rusak', async () => {
    const repo = new LocalRepo();
    await AsyncStorage.setItem(STATE_KEY_V2, '{invalid-json');
    expect(await repo.getState()).toBeNull();
  });
});

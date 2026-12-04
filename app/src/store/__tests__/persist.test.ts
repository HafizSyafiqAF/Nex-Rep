jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import { migrateAccount } from '@/store/persist';
import { COACH_ACCOUNT } from '@/store/seedAccounts';

describe('persist migrateAccount', () => {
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
});

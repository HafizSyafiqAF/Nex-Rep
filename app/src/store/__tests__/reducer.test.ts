import { initialState, reducer } from '@/store/reducer';
import { COACH_ACCOUNT } from '@/store/seedAccounts';
import { CLIENTS } from '@/data/seed';
import { AppState } from '@/types';

describe('reducer coach actions', () => {
  const coachState: AppState = {
    ...initialState,
    hydrated: true,
    account: COACH_ACCOUNT,
    clients: CLIENTS,
  };

  it('REMOVE_CLIENT menghapus klien berdasarkan id tanpa mengubah klien lain', () => {
    const target = CLIENTS[0];
    const next = reducer(coachState, { type: 'REMOVE_CLIENT', payload: target.id });
    expect(next.clients).toHaveLength(CLIENTS.length - 1);
    expect(next.clients.some((c) => c.id === target.id)).toBe(false);
  });

  it('UPDATE_ACCOUNT menyimpan kata kunci specialties coach', () => {
    const next = reducer(coachState, {
      type: 'UPDATE_ACCOUNT',
      payload: { specialties: ['Strength', 'Powerlifting', 'Mobility'] },
    });
    expect(next.account?.specialties).toEqual(['Strength', 'Powerlifting', 'Mobility']);
  });
});

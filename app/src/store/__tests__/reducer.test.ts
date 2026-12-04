import { initialState, reducer } from '@/store/reducer';
import { COACH_ACCOUNT, TRAINEE_ACCOUNT, seedRoutines } from '@/store/seedAccounts';
import { CLIENTS, TEMPLATES } from '@/data/seed';
import { ActiveSession, AppState, Routine, Session } from '@/types';

describe('reducer', () => {
  const coachState: AppState = {
    ...initialState,
    hydrated: true,
    account: COACH_ACCOUNT,
    clients: CLIENTS,
    templates: TEMPLATES,
    routines: seedRoutines(),
  };

  const traineeState: AppState = {
    ...initialState,
    hydrated: true,
    account: TRAINEE_ACCOUNT,
    routines: seedRoutines(),
  };

  it('START_SESSION -> UPDATE_SET -> TOGGLE_SET -> FINISH_SESSION menyimpan sesi dan sync routine', () => {
    const active: ActiveSession = {
      id: 'as-1',
      routineId: traineeState.routines[0].id,
      name: 'Push Day A',
      startedAt: 1_000,
      mutated: true,
      restTimerEndsAt: null,
      restExerciseName: null,
      exercises: [
        {
          id: 'se-1',
          exerciseId: 'ex-bench',
          name: 'Barbell Bench Press',
          muscle: 'Chest',
          restSeconds: 120,
          sets: [{ id: 'st-1', setType: '1', weight: null, reps: null, done: false }],
        },
      ],
    };

    let s = reducer(traineeState, { type: 'START_SESSION', payload: { session: active } });
    expect(s.activeSession?.id).toBe('as-1');

    s = reducer(s, {
      type: 'UPDATE_SET',
      payload: { exerciseId: 'se-1', setId: 'st-1', patch: { weight: 80, reps: 8 } },
    });
    expect(s.activeSession?.exercises[0].sets[0].weight).toBe(80);
    expect(s.activeSession?.exercises[0].sets[0].reps).toBe(8);

    s = reducer(s, {
      type: 'TOGGLE_SET',
      payload: { exerciseId: 'se-1', setId: 'st-1', restSeconds: 120 },
    });
    expect(s.activeSession?.exercises[0].sets[0].done).toBe(true);

    const finished: Session = {
      id: 'as-1',
      routineId: traineeState.routines[0].id,
      name: 'Push Day A',
      startedAt: 1_000,
      finishedAt: 2_000,
      exercises: s.activeSession!.exercises,
      volume: 640,
      prs: [],
    };
    const syncedRoutine: Routine = {
      ...traineeState.routines[0],
      name: 'Push Day A Synced',
      updatedAt: 2_000,
    };

    s = reducer(s, { type: 'FINISH_SESSION', payload: { session: finished, routineToSync: syncedRoutine } });
    expect(s.activeSession).toBeNull();
    expect(s.sessions[0].id).toBe('as-1');
    expect(s.sessions[0].volume).toBe(640);
    expect(s.routines.find((r) => r.id === syncedRoutine.id)?.name).toBe('Push Day A Synced');
  });

  it('UPDATE_ACCOUNT (unit, haptic, myCoach, specialties) dan SET_TIER memperbarui akun', () => {
    let s = reducer(traineeState, {
      type: 'UPDATE_ACCOUNT',
      payload: { unit: 'lbs', hapticEnabled: false, myCoach: null },
    });
    expect(s.account?.unit).toBe('lbs');
    expect(s.account?.hapticEnabled).toBe(false);
    expect(s.account?.myCoach).toBeNull();

    s = reducer(s, { type: 'SET_TIER', payload: 'pro' });
    expect(s.account?.tier).toBe('pro');

    const coachNext = reducer(coachState, {
      type: 'UPDATE_ACCOUNT',
      payload: { specialties: ['Strength', 'Powerlifting', 'Mobility'] },
    });
    expect(coachNext.account?.specialties).toEqual(['Strength', 'Powerlifting', 'Mobility']);
  });

  it('REMOVE_CLIENT menghapus klien berdasarkan id tanpa mengubah klien lain', () => {
    const target = CLIENTS[0];
    const next = reducer(coachState, { type: 'REMOVE_CLIENT', payload: target.id });
    expect(next.clients).toHaveLength(CLIENTS.length - 1);
    expect(next.clients.some((c) => c.id === target.id)).toBe(false);
  });

  it('LOGOUT mempertahankan clients, templates, routines, dan sessions', () => {
    const next = reducer(coachState, { type: 'LOGOUT' });
    expect(next.account).toBeNull();
    expect(next.clients).toHaveLength(CLIENTS.length);
    expect(next.templates).toHaveLength(TEMPLATES.length);
    expect(next.routines).toHaveLength(coachState.routines.length);
  });
});

import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { AppState, Routine, Session, SessionExercise, SetLog } from '@/types';
import { Action, initialState, reducer } from './reducer';
import { localRepo, Repo } from '@/services/repository';
import { COACH_ACCOUNT, TRAINEE_ACCOUNT, seedRoutines, seedSessions } from './seedAccounts';
import { CLIENTS, TEMPLATES } from '@/data/seed';

type Ctx = {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  login: (role: 'trainee' | 'coach') => void;
  logout: () => void;
  resetDemo: () => void;
};

const StoreContext = createContext<Ctx | null>(null);

const freshState = (): AppState => ({
  ...initialState,
  hydrated: true,
  routines: seedRoutines(),
  sessions: seedSessions(),
  clients: CLIENTS,
  templates: TEMPLATES,
});

export function StoreProvider({
  children,
  repo = localRepo,
  initialOverride,
}: {
  children: React.ReactNode;
  repo?: Repo;
  initialOverride?: AppState;
}) {
  const [state, dispatch] = useReducer(reducer, initialOverride ?? initialState);
  const hydrated = useRef(Boolean(initialOverride?.hydrated));

  useEffect(() => {
    if (initialOverride?.hydrated) return;
    let cancelled = false;
    (async () => {
      const stored = await repo.getState();
      if (cancelled) return;
      if (stored) {
        dispatch({ type: 'HYDRATE', payload: { ...stored, hydrated: true } });
      } else {
        dispatch({ type: 'HYDRATE', payload: freshState() });
      }
      hydrated.current = true;
    })();
    return () => {
      cancelled = true;
    };
  }, [repo, initialOverride]);

  useEffect(() => {
    if (!hydrated.current || !state.hydrated) return;
    void repo.saveState(state);
  }, [state, repo]);

  const login = useCallback((role: 'trainee' | 'coach') => {
    dispatch({ type: 'LOGIN', payload: { account: role === 'coach' ? COACH_ACCOUNT : TRAINEE_ACCOUNT } });
  }, []);

  const logout = useCallback(() => {
    dispatch({ type: 'LOGOUT' });
  }, []);

  const resetDemo = useCallback(async () => {
    await repo.clearState();
    dispatch({ type: 'RESET_ALL', payload: freshState() });
  }, [repo]);

  const value = useMemo(() => ({ state, dispatch, login, logout, resetDemo }), [state, login, logout, resetDemo]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

/** Effective role: a coach in "Trainee Mode" sees the trainee UI but keeps coach data. */
export function useEffectiveRole() {
  const { state } = useStore();
  if (!state.account) return 'trainee' as const;
  if (state.account.role === 'coach') return state.viewAsTrainee ? ('trainee' as const) : ('coach' as const);
  return 'trainee' as const;
}

export function useActiveTier() {
  const { state } = useStore();
  return state.account?.tier ?? 'basic';
}

export function buildSessionFromRoutine(routine: Routine): { name: string; exercises: SessionExercise[]; routineId: string } {
  return {
    routineId: routine.id,
    name: routine.name,
    exercises: routine.exercises.map((re) => ({
      id: `se-${re.id}-${Math.random().toString(36).slice(2, 6)}`,
      exerciseId: re.exerciseId,
      name: re.name,
      muscle: re.muscle,
      restSeconds: 120,
      sets: Array.from({ length: re.targetSets }).map((_, i) => ({
        id: `st-${re.id}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        setType: (i === 0 && re.targetSets > 2 ? 'W' : '1') as SetLog['setType'],
        weight: null,
        reps: null,
        done: false,
      })),
    })),
  };
}

export function detectPRs(session: Session, history: Session[]) {
  const bestByExercise = new Map<string, number>();
  history.forEach((s) =>
    s.exercises.forEach((e) =>
      e.sets.forEach((set) => {
        if (!set.done || !set.weight || !set.reps) return;
        const key = e.exerciseId;
        const e1rm = set.weight * (1 + set.reps / 30);
        bestByExercise.set(key, Math.max(bestByExercise.get(key) ?? 0, e1rm));
      }),
    ),
  );

  const prs: Session['prs'] = [];
  session.exercises.forEach((e) => {
    let best = 0;
    let bestWeight = 0;
    let bestReps = 0;
    e.sets.forEach((set) => {
      if (!set.done || !set.weight || !set.reps) return;
      const e1rm = set.weight * (1 + set.reps / 30);
      if (e1rm > best) {
        best = e1rm;
        bestWeight = set.weight;
        bestReps = set.reps;
      }
    });
    if (best > 0 && best > (bestByExercise.get(e.exerciseId) ?? 0) + 0.01) {
      prs.push({ exerciseId: e.exerciseId, exerciseName: e.name, weight: bestWeight, reps: bestReps });
    }
  });
  return prs;
}

export function computeVolume(exercises: SessionExercise[]) {
  return exercises.reduce(
    (sum, e) =>
      sum +
      e.sets.reduce((s, set) => (set.done && set.weight && set.reps ? s + set.weight * set.reps : s), 0),
    0,
  );
}

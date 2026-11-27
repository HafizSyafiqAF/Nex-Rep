import { ActiveSession, AppState, Session, SessionExercise, SetLog } from '@/types';

export type Action =
  | { type: 'HYDRATE'; payload: AppState }
  | { type: 'LOGIN'; payload: { account: AppState['account'] } }
  | { type: 'LOGOUT' }
  | { type: 'SET_VIEW_AS_TRAINEE'; payload: boolean }
  | { type: 'UPDATE_ACCOUNT'; payload: Partial<NonNullable<AppState['account']>> }
  | { type: 'SET_TIER'; payload: 'basic' | 'pro' }
  | { type: 'SAVE_ROUTINE'; payload: AppState['routines'][number] }
  | { type: 'DELETE_ROUTINE'; payload: string }
  | { type: 'START_SESSION'; payload: { session: ActiveSession } }
  | { type: 'CANCEL_SESSION' }
  | { type: 'ADD_EXERCISE'; payload: SessionExercise }
  | { type: 'REMOVE_EXERCISE'; payload: string }
  | { type: 'REPLACE_EXERCISE'; payload: { exerciseId: string; replacement: SessionExercise } }
  | { type: 'ADD_SET'; payload: { exerciseId: string; set: SetLog } }
  | { type: 'REMOVE_SET'; payload: { exerciseId: string; setId: string } }
  | { type: 'UPDATE_SET'; payload: { exerciseId: string; setId: string; patch: Partial<SetLog> } }
  | { type: 'TOGGLE_SET'; payload: { exerciseId: string; setId: string; restSeconds: number } }
  | { type: 'START_REST'; payload: { endsAt: number; exerciseName: string } }
  | { type: 'CLEAR_REST' }
  | { type: 'FINISH_SESSION'; payload: { session: Session; routineToSync: AppState['routines'][number] | null } }
  | { type: 'UPDATE_CLIENT'; payload: { clientId: string; patch: Partial<AppState['clients'][number]> } }
  | { type: 'ADD_CLIENT'; payload: AppState['clients'][number] }
  | { type: 'REMOVE_CLIENT'; payload: string }
  | { type: 'SAVE_TEMPLATE'; payload: AppState['templates'][number] }
  | { type: 'RESET_ALL'; payload: AppState };

export const initialState: AppState = {
  hydrated: false,
  account: null,
  viewAsTrainee: false,
  routines: [],
  sessions: [],
  activeSession: null,
  clients: [],
  templates: [],
};

const patchActive = (state: AppState, fn: (s: ActiveSession) => ActiveSession): AppState => {
  if (!state.activeSession) return state;
  return { ...state, activeSession: fn(state.activeSession) };
};

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'HYDRATE':
      return { ...action.payload, hydrated: true };

    case 'LOGIN':
      return { ...state, account: action.payload.account, viewAsTrainee: false };

    case 'LOGOUT':
      // Klien & template milik coach, bukan sesi login: jangan ikut dibuang.
      return {
        ...initialState,
        hydrated: true,
        routines: state.routines,
        sessions: state.sessions,
        clients: state.clients,
        templates: state.templates,
      };

    case 'SET_VIEW_AS_TRAINEE':
      return { ...state, viewAsTrainee: action.payload };

    case 'UPDATE_ACCOUNT':
      if (!state.account) return state;
      return { ...state, account: { ...state.account, ...action.payload } };

    case 'SET_TIER':
      if (!state.account) return state;
      return { ...state, account: { ...state.account, tier: action.payload } };

    case 'SAVE_ROUTINE': {
      const exists = state.routines.some((r) => r.id === action.payload.id);
      return {
        ...state,
        routines: exists
          ? state.routines.map((r) => (r.id === action.payload.id ? action.payload : r))
          : [action.payload, ...state.routines],
      };
    }

    case 'DELETE_ROUTINE':
      return { ...state, routines: state.routines.filter((r) => r.id !== action.payload) };

    case 'START_SESSION':
      return { ...state, activeSession: action.payload.session };

    case 'CANCEL_SESSION':
      return { ...state, activeSession: null };

    case 'ADD_EXERCISE':
      return patchActive(state, (s) => ({ ...s, exercises: [...s.exercises, action.payload], mutated: true }));

    case 'REMOVE_EXERCISE':
      return patchActive(state, (s) => ({
        ...s,
        exercises: s.exercises.filter((e) => e.id !== action.payload),
        mutated: true,
      }));

    case 'REPLACE_EXERCISE':
      return patchActive(state, (s) => ({
        ...s,
        exercises: s.exercises.map((e) =>
          e.id === action.payload.exerciseId ? action.payload.replacement : e,
        ),
        mutated: true,
      }));

    case 'ADD_SET':
      return patchActive(state, (s) => ({
        ...s,
        exercises: s.exercises.map((e) =>
          e.id === action.payload.exerciseId ? { ...e, sets: [...e.sets, action.payload.set] } : e,
        ),
      }));

    case 'REMOVE_SET':
      return patchActive(state, (s) => ({
        ...s,
        exercises: s.exercises.map((e) =>
          e.id === action.payload.exerciseId
            ? { ...e, sets: e.sets.filter((set) => set.id !== action.payload.setId) }
            : e,
        ),
      }));

    case 'UPDATE_SET':
      return patchActive(state, (s) => ({
        ...s,
        exercises: s.exercises.map((e) =>
          e.id === action.payload.exerciseId
            ? {
                ...e,
                sets: e.sets.map((set) =>
                  set.id === action.payload.setId ? { ...set, ...action.payload.patch } : set,
                ),
              }
            : e,
        ),
      }));

    case 'TOGGLE_SET':
      return patchActive(state, (s) => ({
        ...s,
        exercises: s.exercises.map((e) =>
          e.id === action.payload.exerciseId
            ? {
                ...e,
                sets: e.sets.map((set) =>
                  set.id === action.payload.setId ? { ...set, done: !set.done } : set,
                ),
              }
            : e,
        ),
      }));

    case 'START_REST':
      return patchActive(state, (s) => ({
        ...s,
        restTimerEndsAt: action.payload.endsAt,
        restExerciseName: action.payload.exerciseName,
      }));

    case 'CLEAR_REST':
      return patchActive(state, (s) => ({ ...s, restTimerEndsAt: null, restExerciseName: null }));

    case 'FINISH_SESSION': {
      const routines = action.payload.routineToSync
        ? (() => {
            const exists = state.routines.some((r) => r.id === action.payload.routineToSync!.id);
            return exists
              ? state.routines.map((r) =>
                  r.id === action.payload.routineToSync!.id ? action.payload.routineToSync! : r,
                )
              : [action.payload.routineToSync!, ...state.routines];
          })()
        : state.routines;
      return {
        ...state,
        routines,
        sessions: [action.payload.session, ...state.sessions],
        activeSession: null,
      };
    }

    case 'UPDATE_CLIENT':
      return {
        ...state,
        clients: state.clients.map((c) =>
          c.id === action.payload.clientId ? { ...c, ...action.payload.patch } : c,
        ),
      };

    case 'ADD_CLIENT':
      return { ...state, clients: [action.payload, ...state.clients] };

    case 'REMOVE_CLIENT':
      return { ...state, clients: state.clients.filter((c) => c.id !== action.payload) };

    case 'SAVE_TEMPLATE': {
      const exists = state.templates.some((t) => t.id === action.payload.id);
      return {
        ...state,
        templates: exists
          ? state.templates.map((t) => (t.id === action.payload.id ? action.payload : t))
          : [action.payload, ...state.templates],
      };
    }

    case 'RESET_ALL':
      return { ...action.payload, hydrated: true };

    default:
      return state;
  }
}

export type Role = 'trainee' | 'coach';
export type Tier = 'basic' | 'pro';
export type Unit = 'kg' | 'lbs';

export type SetType = 'W' | '1' | '2' | '3' | 'D' | 'F';

export interface Exercise {
  id: string;
  name: string;
  muscle: string;
  equipment: string;
}

export interface RoutineExercise {
  id: string;
  exerciseId: string;
  name: string;
  muscle: string;
  targetSets: number;
  targetReps: string;
}

export interface Routine {
  id: string;
  name: string;
  exercises: RoutineExercise[];
  updatedAt: number;
}

export interface SetLog {
  id: string;
  setType: SetType;
  weight: number | null;
  reps: number | null;
  done: boolean;
  isPR?: boolean;
}

export interface SessionExercise {
  id: string;
  exerciseId: string;
  name: string;
  muscle: string;
  sets: SetLog[];
  restSeconds: number;
}

export interface PRRecord {
  exerciseId: string;
  exerciseName: string;
  weight: number;
  reps: number;
}

export interface Session {
  id: string;
  routineId: string | null;
  name: string;
  startedAt: number;
  finishedAt: number;
  exercises: SessionExercise[];
  volume: number;
  prs: PRRecord[];
}

export interface ActiveSession {
  id: string;
  routineId: string | null;
  name: string;
  startedAt: number;
  exercises: SessionExercise[];
  /** true when exercises were added/removed/swapped during the session */
  mutated: boolean;
  restTimerEndsAt: number | null;
  restExerciseName: string | null;
}

export type ClientActivity = 'just_updated' | 'idle' | 'needs_attention';

export interface Client {
  id: string;
  name: string;
  initials: string;
  activity: ClientActivity;
  lastUpdate: string;
  adherence: number;
  streak: number;
  program: string;
  note: string;
  checkIn: { weight: number; sleep: number; rpe: number };
  video: { title: string; duration: string; date: string; pendingReview: boolean } | null;
}

export interface ProgramTemplate {
  id: string;
  name: string;
  focus: string;
  exercises: RoutineExercise[];
  weeks: number;
  assigned: number;
  estimatedMinutes?: number;
}

export interface Account {
  id: string;
  email: string;
  role: Role;
  tier: Tier;
  name: string;
  username: string;
  initials: string;
  weightKg: number;
  heightCm: number;
  unit: Unit;
  hapticEnabled: boolean;
  myCoach: { name: string; code: string } | null;
  // coach-only fields
  title: string;
  bio: string;
  specialties: string[];
  coachCode: string;
  logoUri: string | null;
  clientQuota: number;
}

export interface AppState {
  hydrated: boolean;
  account: Account | null;
  /** coach account currently viewing the trainee UI */
  viewAsTrainee: boolean;
  routines: Routine[];
  sessions: Session[];
  activeSession: ActiveSession | null;
  clients: Client[];
  templates: ProgramTemplate[];
}

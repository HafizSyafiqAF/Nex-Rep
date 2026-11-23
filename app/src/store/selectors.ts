import { AppState, Session } from '@/types';
import { isThisWeek } from '@/utils/format';

export function weeklySummary(sessions: Session[]) {
  const week = sessions.filter((s) => isThisWeek(s.startedAt));
  const volume = week.reduce((sum, s) => sum + s.volume, 0);
  const prCount = week.reduce((sum, s) => sum + s.prs.length, 0);
  return { count: week.length, volume, prCount, sessions: week };
}

export function totalStats(sessions: Session[]) {
  const volume = sessions.reduce((sum, s) => sum + s.volume, 0);
  return { count: sessions.length, volume };
}

export function personalRecords(sessions: Session[]) {
  const map = new Map<string, { name: string; weight: number; reps: number; date: number }>();
  sessions.forEach((s) =>
    s.exercises.forEach((e) =>
      e.sets.forEach((set) => {
        if (!set.done || !set.weight || !set.reps) return;
        const e1rm = set.weight * (1 + set.reps / 30);
        const prev = map.get(e.exerciseId);
        const prevE1rm = prev ? prev.weight * (1 + prev.reps / 30) : 0;
        if (!prev || e1rm > prevE1rm) {
          map.set(e.exerciseId, { name: e.name, weight: set.weight, reps: set.reps, date: s.finishedAt });
        }
      }),
    ),
  );
  return [...map.values()].sort((a, b) => b.date - a.date);
}

export function lastPerformanceFor(exerciseId: string, sessions: Session[]) {
  for (const s of sessions) {
    const ex = s.exercises.find((e) => e.exerciseId === exerciseId);
    if (!ex) continue;
    const done = ex.sets.filter((set) => set.done && set.weight && set.reps);
    if (done.length) return { sets: done, date: s.finishedAt, sessionName: s.name };
  }
  return null;
}

export function coachMetrics(state: AppState) {
  const active = state.clients.filter((c) => c.activity !== 'needs_attention').length;
  const attention = state.clients.filter((c) => c.activity === 'needs_attention').length;
  const updatedToday = state.clients.filter((c) => c.activity === 'just_updated').length;
  const pending = state.clients.filter((c) => c.video?.pendingReview).length;
  return { active, attention, updatedToday, pending, total: state.clients.length };
}

export function routineQuota(state: AppState) {
  const limit = state.account?.tier === 'pro' ? Infinity : 3;
  return { used: state.routines.length, limit, reached: state.routines.length >= limit };
}

export function clientQuota(state: AppState) {
  const limit = state.account?.tier === 'pro' ? Infinity : 3;
  return { used: state.clients.length, limit, reached: state.clients.length >= limit };
}

import { dailyWeeklyVolume, routineQuota, weeklySummary } from '@/store/selectors';
import { initialState } from '@/store/reducer';
import { TRAINEE_ACCOUNT } from '@/store/seedAccounts';
import { AppState, Routine, Session } from '@/types';
import { startOfWeek } from '@/utils/format';

const makeSession = (id: string, startedAt: number, volume: number, prCount = 0): Session => ({
  id,
  routineId: 'rt-1',
  name: 'Push Day',
  startedAt,
  finishedAt: startedAt + 3600_000,
  exercises: [],
  volume,
  prs: Array.from({ length: prCount }, (_, i) => ({
    exerciseId: `ex-${i}`,
    exerciseName: `Exercise ${i}`,
    weight: 80,
    reps: 8,
  })),
});

const makeRoutine = (id: string): Routine => ({
  id,
  name: `Routine ${id}`,
  exercises: [],
  updatedAt: Date.now(),
});

describe('selectors', () => {
  describe('weeklySummary', () => {
    it('menghitung jumlah sesi, total volume, dan PR minggu ini saja', () => {
      const monday = startOfWeek();
      const thisWeekA = makeSession('s1', monday + 60_000, 3200, 1);
      const thisWeekB = makeSession('s2', monday + 86_400_000, 4100, 2);
      const lastWeek = makeSession('s0', monday - 60_000, 9999, 5);

      const res = weeklySummary([thisWeekA, thisWeekB, lastWeek]);
      expect(res.count).toBe(2);
      expect(res.volume).toBe(7300);
      expect(res.prCount).toBe(3);
      expect(res.sessions).toHaveLength(2);
    });

    it('mengembalikan 0 jika tidak ada sesi minggu ini', () => {
      const lastWeek = makeSession('s0', startOfWeek() - 86_400_000, 5000, 1);
      const res = weeklySummary([lastWeek]);
      expect(res.count).toBe(0);
      expect(res.volume).toBe(0);
      expect(res.prCount).toBe(0);
    });
  });

  describe('routineQuota', () => {
    const baseState: AppState = {
      ...initialState,
      hydrated: true,
      account: { ...TRAINEE_ACCOUNT, tier: 'basic' },
    };

    it('membatasi akun basic maksimal 3 routine', () => {
      const two = routineQuota({ ...baseState, routines: [makeRoutine('1'), makeRoutine('2')] });
      expect(two).toEqual({ used: 2, limit: 3, reached: false });

      const three = routineQuota({
        ...baseState,
        routines: [makeRoutine('1'), makeRoutine('2'), makeRoutine('3')],
      });
      expect(three).toEqual({ used: 3, limit: 3, reached: true });
    });

    it('mengizinkan akun pro membuat routine tanpa batas', () => {
      const proState: AppState = {
        ...baseState,
        account: { ...TRAINEE_ACCOUNT, tier: 'pro' },
        routines: [makeRoutine('1'), makeRoutine('2'), makeRoutine('3'), makeRoutine('4')],
      };
      expect(routineQuota(proState)).toEqual({ used: 4, limit: Infinity, reached: false });
    });
  });

  describe('dailyWeeklyVolume', () => {
    it('memecah volume minggu ini ke 7 hari (Sen–Min) dan totalnya sama dengan weeklySummary', () => {
      const monday = startOfWeek();
      const monA = makeSession('s1', monday + 3_600_000, 2000);
      const monB = makeSession('s2', monday + 7_200_000, 1500);
      const wed = makeSession('s3', monday + 2 * 86_400_000 + 1000, 4200);
      const lastWeek = makeSession('s0', monday - 1000, 9000);

      const sessions = [monA, monB, wed, lastWeek];
      const daily = dailyWeeklyVolume(sessions);
      const summary = weeklySummary(sessions);

      expect(daily).toHaveLength(7);
      expect(daily[0].label).toBe('Sen');
      expect(daily[0].volume).toBe(3500);
      expect(daily[2].label).toBe('Rab');
      expect(daily[2].volume).toBe(4200);
      expect(daily.filter((d) => d.isToday)).toHaveLength(1);
      expect(daily.reduce((sum, d) => sum + d.volume, 0)).toBe(summary.volume);
    });
  });
});

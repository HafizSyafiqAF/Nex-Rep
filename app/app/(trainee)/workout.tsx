import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { Metric, SectionHeader } from '@/components/Primitives';
import { Sheet } from '@/components/Sheet';
import { SkeletonList } from '@/components/Skeleton';
import { useStore, buildSessionFromRoutine } from '@/store/StoreContext';
import { totalStats, weeklySummary } from '@/store/selectors';
import { Session } from '@/types';
import { colors, radius, space } from '@/theme/tokens';
import { formatShortDate, formatVolume, formatWeight, uid } from '@/utils/format';

export default function WorkoutScreen() {
  const { state, dispatch } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [detail, setDetail] = useState<Session | null>(null);
  const unit = state.account?.unit ?? 'kg';

  const week = useMemo(() => weeklySummary(state.sessions), [state.sessions]);
  const totals = useMemo(() => totalStats(state.sessions), [state.sessions]);

  const startFromRoutine = (routineId: string) => {
    const routine = state.routines.find((r) => r.id === routineId);
    if (!routine) return;
    const built = buildSessionFromRoutine(routine);
    dispatch({
      type: 'START_SESSION',
      payload: {
        session: {
          id: uid('as'),
          routineId: built.routineId,
          name: built.name,
          startedAt: Date.now(),
          exercises: built.exercises,
          mutated: false,
          restTimerEndsAt: null,
          restExerciseName: null,
        },
      },
    });
    setPickerOpen(false);
    router.push('/session');
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + space.lg,
          paddingBottom: space.section + space.navHeight,
          paddingHorizontal: space.page,
          gap: space.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 2 }}>
          <AppText variant="headlineLg" size={24}>
            Workout
          </AppText>
          <AppText variant="labelSm" color={colors.onSurfaceMuted}>
            Eksekusi sesi & riwayat latihan
          </AppText>
        </View>

        {state.activeSession ? (
          <Card style={{ gap: space.md, borderColor: colors.primary + '66' }}>
            <View style={styles.between}>
              <Badge label="SESI AKTIF" color={colors.primary} />
              <AppText variant="mono" size={12} color={colors.onSurfaceMuted}>
                {state.activeSession.exercises.length} gerakan
              </AppText>
            </View>
            <AppText variant="semiBold" size={17}>
              {state.activeSession.name}
            </AppText>
            <Button label="Lanjutkan Latihan" icon="play" onPress={() => router.push('/session')} size="lg" full />
          </Card>
        ) : (
          <Card style={{ gap: space.md }}>
            <View style={styles.between}>
              <AppText variant="semiBold" size={16}>
                Mulai Sesi Baru
              </AppText>
              <Ionicons name="flash" size={18} color={colors.primary} />
            </View>
            <AppText variant="bodyMd" color={colors.onSurfaceMuted}>
              Pilih routine untuk langsung mengisi set & target.
            </AppText>
            <Button label="Pilih Routine" icon="albums-outline" onPress={() => setPickerOpen(true)} size="lg" full />
          </Card>
        )}

        <Card style={styles.metricCard}>
          <Metric label="Minggu ini" value={String(week.count)} unit="sesi" color={colors.primary} />
          <View style={styles.vDivider} />
          <Metric label="Volume minggu" value={formatVolume(week.volume, unit)} unit={unit} />
          <View style={styles.vDivider} />
          <Metric label="Total sesi" value={String(totals.count)} />
        </Card>

        <View>
          <SectionHeader title="Riwayat Latihan" />
          {!state.hydrated ? (
            <SkeletonList count={3} />
          ) : state.sessions.length === 0 ? (
            <EmptyState title="Belum ada riwayat" body="Selesaikan sesi pertamamu untuk melihat progres di sini." />
          ) : (
            <View style={{ gap: space.sm }}>
              {state.sessions.map((s) => (
                <Pressable key={s.id} onPress={() => setDetail(s)}>
                  <Card style={styles.historyCard}>
                    <View style={styles.dateBlock}>
                      <AppText variant="monoBold" size={16} color={colors.primary}>
                        {new Date(s.finishedAt).getDate()}
                      </AppText>
                      <AppText variant="labelSm" size={10} color={colors.onSurfaceMuted}>
                        {new Date(s.finishedAt).toLocaleDateString('id-ID', { month: 'short' })}
                      </AppText>
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <AppText variant="semiBold" size={14}>
                        {s.name}
                      </AppText>
                      <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                        {s.exercises.length} gerakan · {s.exercises.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0)} set
                      </AppText>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 2 }}>
                      <AppText variant="monoSemiBold" size={14}>
                        {formatVolume(s.volume, unit)}
                      </AppText>
                      <AppText variant="labelSm" size={10} color={colors.onSurfaceMuted}>
                        {unit}
                      </AppText>
                    </View>
                  </Card>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <Sheet visible={pickerOpen} onClose={() => setPickerOpen(false)} title="Pilih Routine" subtitle="Mulai sesi dari template tersimpan">
        <ScrollView style={{ maxHeight: 400 }} contentContainerStyle={{ gap: space.sm, paddingBottom: space.md }}>
          {state.routines.map((r) => (
            <Pressable
              key={r.id}
              onPress={() => startFromRoutine(r.id)}
              style={({ pressed }) => [styles.routineRow, pressed && { backgroundColor: colors.surface2 }]}
            >
              <View style={styles.routineIcon}>
                <Ionicons name="barbell-outline" size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="semiBold" size={14}>
                  {r.name}
                </AppText>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  {r.exercises.length} gerakan · {r.exercises.reduce((n, e) => n + e.targetSets, 0)} set
                </AppText>
              </View>
              <Ionicons name="play-circle" size={26} color={colors.primary} />
            </Pressable>
          ))}
          {state.routines.length === 0 ? (
            <EmptyState title="Belum ada routine" actionLabel="Buat routine" onAction={() => { setPickerOpen(false); router.push('/(trainee)/routines'); }} />
          ) : null}
        </ScrollView>
      </Sheet>

      <Sheet visible={!!detail} onClose={() => setDetail(null)} title={detail?.name} subtitle={detail ? formatShortDate(detail.finishedAt) : ''}>
        {detail ? (
          <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ gap: space.md, paddingBottom: space.md }}>
            <View style={styles.detailStats}>
              <Metric label="Volume" value={formatVolume(detail.volume, unit)} unit={unit} />
              <Metric label="Durasi" value={`${Math.round((detail.finishedAt - detail.startedAt) / 60000)}`} unit="menit" />
              <Metric label="PR" value={String(detail.prs.length)} color={colors.premium} />
            </View>
            {detail.exercises.map((e) => (
              <View key={e.id} style={styles.detailExercise}>
                <AppText variant="semiBold" size={13}>
                  {e.name}
                </AppText>
                <View style={{ gap: 2, marginTop: 4 }}>
                  {e.sets
                    .filter((s) => s.done)
                    .map((s, i) => (
                      <View key={s.id} style={styles.detailSetRow}>
                        <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                          Set {i + 1}
                        </AppText>
                        <AppText variant="mono" size={12} color={colors.onSurface}>
                          {s.weight ? formatWeight(s.weight, unit) : 'BW'} × {s.reps}
                        </AppText>
                      </View>
                    ))}
                </View>
              </View>
            ))}
          </ScrollView>
        ) : null}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBase },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  metricCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.lg },
  vDivider: { width: 1, height: 34, backgroundColor: colors.outline, marginHorizontal: space.md },
  historyCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  dateBlock: {
    width: 40,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.surface1,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.md,
    padding: space.md,
  },
  routineIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailStats: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: space.sm },
  detailExercise: {
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    padding: space.md,
  },
  detailSetRow: { flexDirection: 'row', justifyContent: 'space-between' },
});

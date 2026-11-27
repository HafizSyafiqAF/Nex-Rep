import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Chip';
import { Avatar, Metric, ProgressBar, SectionHeader } from '@/components/Primitives';
import { SkeletonList } from '@/components/Skeleton';
import { VolumeChart } from '@/components/VolumeChart';
import { useStore } from '@/store/StoreContext';
import { dailyWeeklyVolume, weeklySummary, personalRecords } from '@/store/selectors';
import { colors, radius, space } from '@/theme/tokens';
import { formatShortDate, formatVolume, formatWeight } from '@/utils/format';

export default function TraineeHome() {
  const { state, dispatch } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = state.account;
  const unit = account?.unit ?? 'kg';

  const summary = useMemo(() => weeklySummary(state.sessions), [state.sessions]);
  const dailyVolume = useMemo(() => dailyWeeklyVolume(state.sessions), [state.sessions]);
  const prs = useMemo(() => personalRecords(state.sessions).slice(0, 3), [state.sessions]);
  const todayRoutine = state.routines[0];
  const weeklyGoal = 4;
  const goalPct = Math.min(100, Math.round((summary.count / weeklyGoal) * 100));

  const startToday = () => {
    if (todayRoutine) router.push(`/routine/${todayRoutine.id}`);
    else router.push('/(trainee)/routines');
  };

  if (!account) return null;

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
        <View style={styles.headerRow}>
          <View style={{ gap: 2 }}>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
            </AppText>
            <AppText variant="headlineLg" size={22}>
              Halo, {account.name.split(' ')[0]}
            </AppText>
          </View>
          <Pressable onPress={() => router.push('/(trainee)/profile')}>
            <Avatar initials={account.initials} color={colors.surface2} />
          </Pressable>
        </View>

        <Card style={{ gap: space.lg }}>
          <View style={styles.between}>
            <AppText variant="semiBold" size={16}>
              Ringkasan Mingguan
            </AppText>
            <Badge label={`${summary.count}/${weeklyGoal} sesi`} color={colors.primary} />
          </View>

          <View style={styles.metricRow}>
            <Metric label="Sesi" value={String(summary.count)} color={colors.primary} />
            <View style={styles.vDivider} />
            <Metric label="Volume" value={formatVolume(summary.volume, unit)} unit={unit} />
            <View style={styles.vDivider} />
            <Metric label="PR Baru" value={String(summary.prCount)} color={colors.premium} />
          </View>

          <VolumeChart data={dailyVolume} unit={unit} />

          <View style={{ gap: space.sm }}>
            <ProgressBar value={goalPct} />
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              {goalPct >= 100 ? 'Target mingguan tercapai. Mantap.' : `${weeklyGoal - summary.count} sesi lagi untuk target minggu ini`}
            </AppText>
          </View>
        </Card>

        <View>
          <SectionHeader title="Smart Routine Hari Ini" action="Semua" onAction={() => router.push('/(trainee)/routines')} />
          {todayRoutine ? (
            <Card style={{ gap: space.md, borderColor: colors.primary + '55' }}>
              <View style={styles.between}>
                <View style={{ gap: 2, flex: 1 }}>
                  <AppText variant="semiBold" size={17}>
                    {todayRoutine.name}
                  </AppText>
                  <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                    {todayRoutine.exercises.length} gerakan · {todayRoutine.exercises.reduce((n, e) => n + e.targetSets, 0)} set
                  </AppText>
                </View>
                <View style={styles.iconBadge}>
                  <Ionicons name="barbell-outline" size={20} color={colors.primary} />
                </View>
              </View>

              <View style={styles.exerciseList}>
                {todayRoutine.exercises.slice(0, 3).map((ex) => (
                  <View key={ex.id} style={styles.exerciseRow}>
                    <View style={styles.dot} />
                    <AppText variant="bodyMd" style={{ flex: 1 }} numberOfLines={1}>
                      {ex.name}
                    </AppText>
                    <AppText variant="mono" size={12} color={colors.onSurfaceMuted}>
                      {ex.targetSets}×{ex.targetReps}
                    </AppText>
                  </View>
                ))}
                {todayRoutine.exercises.length > 3 ? (
                  <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                    +{todayRoutine.exercises.length - 3} gerakan lain
                  </AppText>
                ) : null}
              </View>

              <Button label="Mulai Latihan" icon="play" onPress={startToday} size="lg" full />
            </Card>
          ) : (
            <Card style={{ gap: space.md, alignItems: 'center' }}>
              <AppText variant="bodyMd" color={colors.onSurfaceMuted} center>
                Belum ada routine. Buat Smart Routine pertama kamu.
              </AppText>
              <Button label="Buat Routine" onPress={() => router.push('/(trainee)/routines')} variant="secondary" />
            </Card>
          )}
        </View>

        {prs.length ? (
          <View>
            <SectionHeader title="Personal Record" />
            <View style={{ gap: space.sm }}>
              {prs.map((pr) => (
                <Card key={pr.name} style={styles.prCard}>
                  <View style={styles.iconBadge}>
                    <Ionicons name="trophy" size={18} color={colors.premium} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <AppText variant="semiBold" size={14} numberOfLines={1}>
                      {pr.name}
                    </AppText>
                    <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                      {formatShortDate(pr.date)}
                    </AppText>
                  </View>
                  <AppText variant="monoBold" size={16} color={colors.premium}>
                    {formatWeight(pr.weight, unit)} × {pr.reps}
                  </AppText>
                </Card>
              ))}
            </View>
          </View>
        ) : null}

        <View>
          <SectionHeader title="Riwayat Sesi" action="Lihat semua" onAction={() => router.push('/(trainee)/workout')} />
          {!state.hydrated ? (
            <SkeletonList count={3} />
          ) : (
          <View style={{ gap: space.sm }}>
            {state.sessions.slice(0, 4).map((s) => (
              <Card key={s.id} style={styles.historyCard}>
                <View style={{ flex: 1, gap: 2 }}>
                  <AppText variant="semiBold" size={14}>
                    {s.name}
                  </AppText>
                  <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                    {formatShortDate(s.finishedAt)} · {s.exercises.length} gerakan
                  </AppText>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <AppText variant="monoSemiBold" size={14}>
                    {formatVolume(s.volume, unit)} {unit}
                  </AppText>
                  {s.prs.length ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                      <Ionicons name="trophy" size={10} color={colors.premium} />
                      <AppText variant="labelSm" size={10} color={colors.premium}>
                        {s.prs.length} PR
                      </AppText>
                    </View>
                  ) : null}
                </View>
              </Card>
            ))}
          </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBase },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  metricRow: { flexDirection: 'row', alignItems: 'center' },
  vDivider: { width: 1, height: 34, backgroundColor: colors.outline, marginHorizontal: space.md },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseList: { gap: space.sm },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.onSurfaceMuted },
  prCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  historyCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
});

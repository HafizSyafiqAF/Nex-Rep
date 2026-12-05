import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Chip';
import { ExercisePicker } from '@/components/ExercisePicker';
import { Sheet } from '@/components/Sheet';
import { detectPRs, computeVolume, useStore } from '@/store/StoreContext';
import { ActiveSession, PRRecord, Routine, Session, SetLog, SetType } from '@/types';
import { easeOut } from '@/theme/motion';
import { colors, fonts, motion, radius, space } from '@/theme/tokens';
import { formatClock, formatVolume, formatWeight, fromDisplayWeight, toDisplayWeight, uid } from '@/utils/format';
import { triggerImpact, triggerNotify, triggerSelection } from '@/utils/haptics';
import { afterTouch, confirm, notify } from '@/utils/dialog';

const SET_TYPES: SetType[] = ['W', '1', '2', '3', 'D', 'F'];
const MAX_WEIGHT = 400;

const SET_TYPE_COLOR: Record<SetType, string> = {
  W: colors.onSurfaceMuted,
  '1': colors.primary,
  '2': colors.primary,
  '3': colors.primary,
  D: colors.warning,
  F: colors.danger,
};

function DoneCheckButton({
  done,
  onPress,
  label,
}: {
  done: boolean;
  onPress: () => void;
  label: string;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(done ? 1 : 0.85)).current;

  useEffect(() => {
    const half = Math.round(motion.stateChange / 2);
    const anim = Animated.parallel([
      Animated.sequence([
        Animated.timing(scale, { toValue: done ? 1.12 : 0.92, duration: half, easing: easeOut, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: half, easing: easeOut, useNativeDriver: true }),
      ]),
      Animated.timing(opacity, { toValue: done ? 1 : 0.85, duration: motion.stateChange, easing: easeOut, useNativeDriver: true }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [done, scale, opacity]);

  return (
    <Pressable onPress={onPress} hitSlop={4} accessibilityLabel={label}>
      <Animated.View style={[styles.doneBtn, done && styles.doneBtnActive, { opacity, transform: [{ scale }] }]}>
        <Ionicons name="checkmark" size={18} color={done ? '#FFFFFF' : colors.onSurfaceMuted} />
      </Animated.View>
    </Pressable>
  );
}

export default function SessionScreen() {
  const { state, dispatch } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const active = state.activeSession;
  const [now, setNow] = useState(Date.now());
  const [pickerFor, setPickerFor] = useState<string | 'add' | null>(null);
  const [finishOpen, setFinishOpen] = useState(false);
  const [celebration, setCelebration] = useState<PRRecord[]>([]);
  const [weightDrafts, setWeightDrafts] = useState<Record<string, string>>({});
  const finishingRef = useRef(false);
  const celebrateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (celebrateTimerRef.current) clearTimeout(celebrateTimerRef.current);
    };
  }, []);

  const unit = state.account?.unit ?? 'kg';
  const hapticOn = state.account?.hapticEnabled !== false;
  const hapticOnRef = useRef(hapticOn);
  hapticOnRef.current = hapticOn;

  const impact = (style: Haptics.ImpactFeedbackStyle) => triggerImpact(hapticOnRef.current, style);
  const hapticNotify = (type: Haptics.NotificationFeedbackType) => triggerNotify(hapticOnRef.current, type);
  const select = () => triggerSelection(hapticOnRef.current);

  useEffect(() => {
    setWeightDrafts({});
  }, [unit]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const restRemaining = active?.restTimerEndsAt ? Math.max(0, Math.ceil((active.restTimerEndsAt - now) / 1000)) : 0;

  useEffect(() => {
    if (active?.restTimerEndsAt && restRemaining <= 0) {
      dispatch({ type: 'CLEAR_REST' });
      impact(Haptics.ImpactFeedbackStyle.Heavy);
    }
  }, [active?.restTimerEndsAt, restRemaining, dispatch]);

  const volume = useMemo(() => (active ? computeVolume(active.exercises) : 0), [active]);
  const doneSets = useMemo(
    () => (active ? active.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0) : 0),
    [active],
  );
  const totalSets = useMemo(
    () => (active ? active.exercises.reduce((n, e) => n + e.sets.length, 0) : 0),
    [active],
  );

  if (!active) {
    if (finishingRef.current) {
      // Sesi sudah di-commit, activeSession jadi null. Overlay PR harus tetap
      // tampil di sini — sebelumnya branch ini render View kosong (layar hitam).
      return (
        <View style={styles.root}>
          {celebration.length ? (
            <View style={styles.celebration}>
              <View style={styles.celebrationCard}>
                <View style={styles.trophyWrap}>
                  <Ionicons name="trophy" size={30} color={colors.onPrimary} />
                </View>
                <AppText variant="headlineMd" center>
                  Personal Record!
                </AppText>
                {celebration.slice(0, 3).map((pr) => (
                  <AppText key={pr.exerciseId} variant="mono" size={13} color={colors.premium} center>
                    {pr.exerciseName} — {formatWeight(pr.weight, unit)} × {pr.reps}
                  </AppText>
                ))}
                <Badge label={`${celebration.length} PR baru`} color={colors.premium} />
              </View>
            </View>
          ) : null}
        </View>
      );
    }
    return (
      <View style={[styles.root, { paddingTop: insets.top + space.xl, paddingHorizontal: space.page }]}>
        <AppText variant="headlineMd">Tidak ada sesi aktif</AppText>
        <AppText variant="bodyMd" color={colors.onSurfaceMuted} style={{ marginTop: space.sm }}>
          Pilih routine lalu tekan Mulai Latihan.
        </AppText>
        <Button label="Kembali" onPress={() => router.back()} style={{ marginTop: space.lg }} variant="secondary" />
      </View>
    );
  }

  const updateSet = (exerciseId: string, setId: string, patch: Partial<SetLog>) =>
    dispatch({ type: 'UPDATE_SET', payload: { exerciseId, setId, patch } });

  const toggleSet = (exerciseId: string, set: SetLog, restSeconds: number) => {
    if (!set.done) {
      if (!set.weight || !set.reps) {
        hapticNotify(Haptics.NotificationFeedbackType.Warning);
        notify('Data belum lengkap', 'Isi beban dan repetisi sebelum menandai set selesai.');
        return;
      }
      impact(Haptics.ImpactFeedbackStyle.Medium);
      dispatch({ type: 'TOGGLE_SET', payload: { exerciseId, setId: set.id, restSeconds } });
      dispatch({
        type: 'START_REST',
        payload: { endsAt: Date.now() + restSeconds * 1000, exerciseName: '' },
      });
    } else {
      dispatch({ type: 'TOGGLE_SET', payload: { exerciseId, setId: set.id, restSeconds } });
    }
  };

  const cycleSetType = (exerciseId: string, set: SetLog) => {
    const idx = SET_TYPES.indexOf(set.setType);
    const next = SET_TYPES[(idx + 1) % SET_TYPES.length];
    updateSet(exerciseId, set.id, { setType: next });
    select();
  };

  const addSet = (exerciseId: string) => {
    const ex = active.exercises.find((e) => e.id === exerciseId);
    if (!ex) return;
    const last = ex.sets[ex.sets.length - 1];
    dispatch({
      type: 'ADD_SET',
      payload: {
        exerciseId,
        set: {
          id: uid('st'),
          setType: '1',
          weight: last?.weight ?? null,
          reps: last?.reps ?? null,
          done: false,
        },
      },
    });
  };

  const removeSet = (exerciseId: string, setId: string) =>
    dispatch({ type: 'REMOVE_SET', payload: { exerciseId, setId } });

  const buildSessionPayload = (): Session => {
    const finishedAt = Date.now();
    const base: Session = {
      id: active.id,
      routineId: active.routineId,
      name: active.name,
      startedAt: active.startedAt,
      finishedAt,
      exercises: active.exercises,
      volume: computeVolume(active.exercises),
      prs: [],
    };
    return { ...base, prs: detectPRs(base, state.sessions) };
  };

  const attemptFinish = () => {
    if (finishingRef.current) return;
    // Tutup keyboard dulu: di web, tap pertama hanya blur input sehingga tap pada
    // "Selesai Latihan" terbuang (tombol terasa tidak berfungsi).
    Keyboard.dismiss();
    if (doneSets === 0) {
      // Tidak ada set selesai: tawarkan keluar tanpa menyimpan (dulu hanya Alert
      // yang no-op di web sehingga tombol terasa mati).
      confirm('Belum ada set selesai', 'Belum ada set yang ditandai selesai. Keluar tanpa menyimpan sesi ini?', {
        confirmLabel: 'Keluar tanpa simpan',
        cancelLabel: 'Lanjut latihan',
        destructive: true,
        onConfirm: () => {
          finishingRef.current = true;
          dispatch({ type: 'CANCEL_SESSION' });
          afterTouch(() => router.back());
        },
      });
      return;
    }
    if (active.mutated) {
      // Buka Sheet di frame berikutnya: membuka Modal di tengah touch sequence
      // membuat react-native-web kehilangan touch aktif.
      setTimeout(() => setFinishOpen(true), 0);
      return;
    }
    finalize(null);
  };

  const finalize = (syncToRoutine: boolean | null) => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    const session = buildSessionPayload();
    let routineToSync: Routine | null = null;

    if (syncToRoutine && active.routineId) {
      const original = state.routines.find((r) => r.id === active.routineId);
      routineToSync = {
        id: active.routineId,
        name: original?.name ?? active.name,
        updatedAt: Date.now(),
        exercises: active.exercises.map((e) => ({
          id: e.id,
          exerciseId: e.exerciseId,
          name: e.name,
          muscle: e.muscle,
          targetSets: e.sets.length,
          targetReps: original?.exercises.find((x) => x.exerciseId === e.exerciseId)?.targetReps ?? '8-12',
        })),
      };
    }

    // Tunda tutup Sheet + commit ke store + navigasi sampai touch sequence selesai,
    // kalau tidak react-native-web melempar "Cannot find single active touch" saat
    // Modal/screen unmount di tengah tap.
    setTimeout(() => {
      setFinishOpen(false);
      dispatch({ type: 'FINISH_SESSION', payload: { session, routineToSync } });

      if (session.prs.length) {
        hapticNotify(Haptics.NotificationFeedbackType.Success);
        setCelebration(session.prs);
        celebrateTimerRef.current = setTimeout(() => {
          setCelebration([]);
          router.replace('/(trainee)/home');
        }, 2200);
      } else {
        router.replace('/(trainee)/home');
      }
    }, 0);
  };

  const confirmCancel = () => {
    confirm('Batalkan sesi?', 'Semua data sesi ini akan hilang.', {
      confirmLabel: 'Batalkan',
      cancelLabel: 'Lanjut latihan',
      destructive: true,
      onConfirm: () => {
        dispatch({ type: 'CANCEL_SESSION' });
        afterTouch(() => router.back());
      },
    });
  };

  return (
    <View style={styles.root}>
      {/* Sticky header */}
      <View style={[styles.header, { paddingTop: insets.top + space.sm }]}>
        <View style={styles.headerTop}>
          <Pressable
            onPress={confirmCancel}
            style={styles.headerIcon}
            hitSlop={6}
            accessibilityLabel="Batalkan sesi latihan"
          >
            <Ionicons name="close" size={22} color={colors.onSurface} />
          </Pressable>
          <View style={{ flex: 1, gap: 1 }}>
            <AppText variant="semiBold" size={15} numberOfLines={1}>
              {active.name}
            </AppText>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Ionicons name="time-outline" size={12} color={colors.onSurfaceMuted} />
              <AppText variant="mono" size={12} color={colors.onSurfaceMuted}>
                {formatClock((now - active.startedAt) / 1000)}
              </AppText>
              <AppText variant="mono" size={12} color={colors.primary}>
                {formatVolume(volume, unit)} {unit}
              </AppText>
            </View>
          </View>
          <Button
            label="Selesai"
            onPress={attemptFinish}
            size="md"
          />
        </View>

        {active.restTimerEndsAt && restRemaining > 0 ? (
          <View style={styles.restBar}>
            <Ionicons name="timer-outline" size={16} color={colors.coachAccent} />
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              Rest Timer
            </AppText>
            <AppText variant="monoBold" size={16} color={colors.coachAccent} style={{ flex: 1 }}>
              {formatClock(restRemaining)}
            </AppText>
            <Pressable
              onPress={() => dispatch({ type: 'CLEAR_REST' })}
              style={styles.skipBtn}
              hitSlop={10}
              accessibilityLabel="Lewati rest timer"
            >
              <AppText variant="semiBold" size={12} color={colors.onSurface}>
                Skip
              </AppText>
            </Pressable>
          </View>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: space.page, paddingBottom: insets.bottom + 120, gap: space.md, paddingTop: space.md }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.gridHead}>
          <AppText variant="labelSm" color={colors.onSurfaceMuted} style={styles.colSet}>
            SET
          </AppText>
          <AppText variant="labelSm" color={colors.onSurfaceMuted} style={styles.colInput}>
            {unit.toUpperCase()}
          </AppText>
          <AppText variant="labelSm" color={colors.onSurfaceMuted} style={styles.colInput}>
            REPS
          </AppText>
          <AppText variant="labelSm" color={colors.onSurfaceMuted} style={styles.colDone}>
            DONE
          </AppText>
        </View>

        {active.exercises.map((exercise) => {
          const hasTypo = exercise.sets.some((s) => (s.weight ?? 0) > MAX_WEIGHT);
          return (
            <Card key={exercise.id} style={{ gap: space.sm, padding: space.md }}>
              <View style={styles.exerciseHead}>
                <View style={{ flex: 1, gap: 1 }}>
                  <AppText variant="semiBold" size={15} numberOfLines={1}>
                    {exercise.name}
                  </AppText>
                  <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                    {exercise.muscle} · rest {exercise.restSeconds}s
                  </AppText>
                </View>
                <Pressable
                  onPress={() => setPickerFor(exercise.id)}
                  hitSlop={8}
                  style={styles.miniBtn}
                  accessibilityLabel={`Ganti gerakan ${exercise.name}`}
                >
                  <Ionicons name="swap-horizontal" size={16} color={colors.onSurfaceMuted} />
                </Pressable>
                <Pressable
                  onPress={() => dispatch({ type: 'REMOVE_EXERCISE', payload: exercise.id })}
                  hitSlop={8}
                  style={styles.miniBtn}
                  accessibilityLabel={`Hapus gerakan ${exercise.name}`}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                </Pressable>
              </View>

              {hasTypo ? (
                <View style={styles.typoBanner}>
                  <Ionicons name="warning" size={14} color={colors.danger} />
                  <AppText variant="labelSm" size={11} color={colors.danger} style={{ flex: 1 }}>
                    Beban &gt; {formatWeight(MAX_WEIGHT, unit)} terdeteksi. Cek lagi input kamu.
                  </AppText>
                </View>
              ) : null}

              {exercise.sets.map((set, index) => {
                const isTypo = (set.weight ?? 0) > MAX_WEIGHT;
                const displayWeight =
                  weightDrafts[set.id] ?? (set.weight === null ? '' : String(toDisplayWeight(set.weight, unit)));
                return (
                  <View key={set.id} style={[styles.setRow, set.done && styles.setRowDone]}>
                    <Pressable
                      onPress={() => cycleSetType(exercise.id, set)}
                      style={styles.colSet}
                      hitSlop={{ top: 8, bottom: 8, left: 2, right: 2 }}
                      accessibilityLabel={`Tipe set ${index + 1}: ${set.setType}`}
                    >
                      <View style={[styles.typeBadge, { borderColor: SET_TYPE_COLOR[set.setType] }]}>
                        <AppText variant="monoBold" size={11} color={SET_TYPE_COLOR[set.setType]}>
                          {set.setType}
                        </AppText>
                      </View>
                    </Pressable>

                    <TextInput
                      value={displayWeight}
                      onChangeText={(t) => {
                        const raw = t.replace(/[^0-9.]/g, '');
                        const parts = raw.split('.');
                        const cleaned = parts.length > 1 ? `${parts[0]}.${parts.slice(1).join('')}` : parts[0];
                        setWeightDrafts((prev) => ({ ...prev, [set.id]: cleaned }));
                        const parsed = cleaned === '' || cleaned === '.' ? null : Number(cleaned);
                        const weightKg =
                          parsed === null || Number.isNaN(parsed) ? null : fromDisplayWeight(parsed, unit);
                        updateSet(exercise.id, set.id, { weight: weightKg });
                        if (weightKg !== null && weightKg > MAX_WEIGHT) {
                          impact(Haptics.ImpactFeedbackStyle.Heavy);
                        }
                      }}
                      onBlur={() =>
                        setWeightDrafts((prev) => {
                          if (!(set.id in prev)) return prev;
                          const next = { ...prev };
                          delete next[set.id];
                          return next;
                        })
                      }
                      keyboardType="decimal-pad"
                      placeholder="0"
                      placeholderTextColor={colors.onSurfaceMuted}
                      style={[styles.colInput, styles.setInput, isTypo && { borderColor: colors.danger }]}
                      editable={!set.done}
                    />

                    <TextInput
                      value={set.reps === null ? '' : String(set.reps)}
                      onChangeText={(t) => {
                        const cleaned = t.replace(/[^0-9]/g, '');
                        updateSet(exercise.id, set.id, { reps: cleaned === '' ? null : Number(cleaned) });
                      }}
                      keyboardType="number-pad"
                      placeholder="0"
                      placeholderTextColor={colors.onSurfaceMuted}
                      style={[styles.colInput, styles.setInput]}
                      editable={!set.done}
                    />

                    <View style={styles.colDone}>
                      <DoneCheckButton
                        done={set.done}
                        onPress={() => toggleSet(exercise.id, set, exercise.restSeconds)}
                        label={set.done ? `Batalkan set ${index + 1}` : `Tandai set ${index + 1} selesai`}
                      />
                    </View>

                    {!set.done && exercise.sets.length > 1 ? (
                      <Pressable
                        onPress={() => removeSet(exercise.id, set.id)}
                        hitSlop={14}
                        style={styles.removeSet}
                        accessibilityLabel={`Hapus set ${index + 1}`}
                      >
                        <Ionicons name="close" size={13} color={colors.onSurfaceMuted} />
                      </Pressable>
                    ) : (
                      <View style={{ width: 18 }} />
                    )}
                  </View>
                );
              })}

              <Pressable onPress={() => addSet(exercise.id)} style={styles.addSetBtn}>
                <Ionicons name="add" size={14} color={colors.onSurfaceMuted} />
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  Tambah set
                </AppText>
              </Pressable>
            </Card>
          );
        })}

        <Button label="Tambah gerakan" variant="secondary" icon="add" onPress={() => setPickerFor('add')} full />
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + space.md }]}>
        <View style={{ flex: 1 }}>
          <AppText variant="labelSm" color={colors.onSurfaceMuted}>
            Progress set
          </AppText>
          <AppText variant="monoBold" size={16}>
            {doneSets}/{totalSets}
          </AppText>
          {doneSets === 0 ? (
            <AppText variant="labelSm" size={10} color={colors.onSurfaceMuted}>
              Isi {unit} &amp; rep, lalu tap ✓
            </AppText>
          ) : null}
        </View>
        <Button
          label="Selesai Latihan"
          onPress={attemptFinish}
          size="lg"
        />
      </View>

      <ExercisePicker
        visible={pickerFor !== null}
        onClose={() => setPickerFor(null)}
        onPick={(exercise) => {
          const newExercise = {
            id: uid('se'),
            exerciseId: exercise.id,
            name: exercise.name,
            muscle: exercise.muscle,
            restSeconds: 120,
            sets: [{ id: uid('st'), setType: '1' as SetType, weight: null, reps: null, done: false }],
          };
          if (pickerFor === 'add') {
            dispatch({ type: 'ADD_EXERCISE', payload: newExercise });
          } else if (pickerFor) {
            dispatch({ type: 'REPLACE_EXERCISE', payload: { exerciseId: pickerFor, replacement: newExercise } });
          }
          setPickerFor(null);
        }}
      />

      <Sheet
        visible={finishOpen}
        onClose={() => setFinishOpen(false)}
        title="Update Routine?"
        subtitle="Kamu mengubah gerakan di sesi ini. Simpan perubahan ke routine asli?"
      >
        <View style={{ gap: space.md }}>
          <Button
            label="Simpan ke Routine Asli"
            icon="save-outline"
            size="lg"
            full
            onPress={() => finalize(true)}
          />
          <Button label="Tidak, Hanya Hari Ini" variant="secondary" size="lg" full onPress={() => finalize(false)} />
        </View>
      </Sheet>

      {celebration.length ? (
        <View style={styles.celebration}>
          <View style={styles.celebrationCard}>
            <View style={styles.trophyWrap}>
              <Ionicons name="trophy" size={30} color={colors.onPrimary} />
            </View>
            <AppText variant="headlineMd" center>
              Personal Record!
            </AppText>
            {celebration.slice(0, 3).map((pr) => (
              <AppText key={pr.exerciseId} variant="mono" size={13} color={colors.premium} center>
                {pr.exerciseName} — {pr.weight}kg × {pr.reps}
              </AppText>
            ))}
            <Badge label={`${celebration.length} PR baru`} color={colors.premium} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBase },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
    paddingHorizontal: space.page,
    paddingBottom: space.sm,
    backgroundColor: colors.bgBase,
    gap: space.sm,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.base,
    backgroundColor: colors.surface1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.coachContainer,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  skipBtn: {
    backgroundColor: colors.surface2,
    borderRadius: radius.sm,
    paddingHorizontal: space.md,
    paddingVertical: 4,
  },
  gridHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.xs },
  colSet: { width: 44, alignItems: 'center', justifyContent: 'center', textAlign: 'center' },
  colInput: { flex: 1, textAlign: 'center' },
  colDone: { width: 48, alignItems: 'center' },
  exerciseHead: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  miniBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
  },
  typoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    backgroundColor: colors.danger + '1A',
    borderWidth: 1,
    borderColor: colors.danger + '55',
    borderRadius: radius.sm,
    paddingHorizontal: space.sm,
    paddingVertical: 6,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingVertical: 2,
  },
  setRowDone: {
    backgroundColor: colors.success + '1A',
    borderColor: colors.success + '4D',
    paddingHorizontal: space.xs,
  },
  typeBadge: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setInput: {
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.sm,
    height: 44,
    color: colors.onSurface,
    fontFamily: fonts.monoSemiBold,
    fontSize: 16,
    textAlign: 'center',
  },
  doneBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtnActive: { backgroundColor: colors.success },
  removeSet: { width: 18, alignItems: 'center' },
  addSetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    paddingVertical: space.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.outline,
    marginTop: space.xs,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    paddingHorizontal: space.page,
    paddingTop: space.md,
    backgroundColor: colors.bgBase,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  celebration: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15,17,21,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xl,
  },
  celebrationCard: {
    backgroundColor: colors.surface1,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.premium + '66',
    padding: space.xl,
    alignItems: 'center',
    gap: space.md,
    width: '100%',
  },
  trophyWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.premium,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

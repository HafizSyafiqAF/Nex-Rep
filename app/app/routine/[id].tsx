import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Badge } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ExercisePicker } from '@/components/ExercisePicker';
import { useStore, buildSessionFromRoutine } from '@/store/StoreContext';
import { Routine, RoutineExercise } from '@/types';
import { colors, radius, space } from '@/theme/tokens';
import { uid } from '@/utils/format';
import { afterTouch, confirm } from '@/utils/dialog';

export default function RoutineDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const existing = state.routines.find((r) => r.id === id);
  const isNew = id === 'new';

  const [name, setName] = useState(existing?.name ?? '');
  const [exercises, setExercises] = useState<RoutineExercise[]>(existing?.exercises ?? []);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editing, setEditing] = useState(isNew || !existing);

  const canSave = name.trim().length > 1 && exercises.length > 0;

  const totalSets = useMemo(() => exercises.reduce((n, e) => n + e.targetSets, 0), [exercises]);

  const save = () => {
    if (!canSave) return;
    const routine: Routine = {
      id: existing?.id ?? uid('rt'),
      name: name.trim(),
      exercises,
      updatedAt: Date.now(),
    };
    dispatch({ type: 'SAVE_ROUTINE', payload: routine });
    setEditing(false);
    if (isNew) router.replace(`/routine/${routine.id}`);
  };

  const removeRoutine = () => {
    if (!existing) return;
    confirm('Hapus routine?', `"${existing.name}" akan dihapus permanen.`, {
      confirmLabel: 'Hapus',
      destructive: true,
      onConfirm: () => {
        dispatch({ type: 'DELETE_ROUTINE', payload: existing.id });
        afterTouch(() => router.back());
      },
    });
  };

  const startSession = () => {
    if (!existing) return;
    const built = buildSessionFromRoutine(existing);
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
    router.push('/session');
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= exercises.length) return;
    const next = [...exercises];
    [next[index], next[target]] = [next[target], next[index]];
    setExercises(next);
  };

  const adjustSets = (exId: string, delta: number) => {
    setExercises((prev) =>
      prev.map((e) => (e.id === exId ? { ...e, targetSets: Math.max(1, Math.min(10, e.targetSets + delta)) } : e)),
    );
  };

  if (!existing && !isNew) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + space.xl, paddingHorizontal: space.page }]}>
        <EmptyState title="Routine tidak ditemukan" actionLabel="Kembali" onAction={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + space.sm }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={4} accessibilityLabel="Kembali">
          <Ionicons name="chevron-back" size={22} color={colors.onSurface} />
        </Pressable>
        <AppText variant="semiBold" size={16} style={{ flex: 1 }} numberOfLines={1}>
          {isNew ? 'Smart Routine Baru' : editing ? 'Edit Routine' : existing?.name}
        </AppText>
        {!isNew ? (
          <Pressable
            onPress={() => setEditing((v) => !v)}
            style={styles.iconBtn}
            hitSlop={4}
            accessibilityLabel={editing ? 'Tutup edit routine' : 'Edit routine'}
          >
            <Ionicons name={editing ? 'close' : 'create-outline'} size={20} color={colors.onSurface} />
          </Pressable>
        ) : null}
        {existing && !editing ? (
          <Pressable onPress={removeRoutine} style={styles.iconBtn} hitSlop={4} accessibilityLabel="Hapus routine">
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.page,
          paddingBottom: insets.bottom + 140,
          gap: space.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        {editing ? (
          <Input
            label="Nama routine"
            placeholder="cth. Push Day A"
            value={name}
            onChangeText={setName}
            containerStyle={{ marginTop: space.md }}
          />
        ) : (
          <View style={{ gap: space.xs, marginTop: space.md }}>
            <AppText variant="headlineLg" size={22}>
              {name}
            </AppText>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              {exercises.length} gerakan · {totalSets} set
            </AppText>
          </View>
        )}

        <View style={{ gap: space.md }}>
          {exercises.length === 0 ? (
            <EmptyState
              icon="add-circle-outline"
              title="Belum ada gerakan"
              body="Tambahkan gerakan dari database untuk menyusun routine."
              actionLabel="Tambah gerakan"
              onAction={() => setPickerOpen(true)}
            />
          ) : (
            exercises.map((ex, index) => (
              <Card key={ex.id} style={{ gap: space.md }}>
                <View style={styles.exerciseHead}>
                  <View style={styles.indexBadge}>
                    <AppText variant="monoBold" size={12} color={colors.primary}>
                      {index + 1}
                    </AppText>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <AppText variant="semiBold" size={15} numberOfLines={1}>
                      {ex.name}
                    </AppText>
                    <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                      {ex.muscle}
                    </AppText>
                  </View>
                  {editing ? (
                    <Pressable
                      onPress={() => setExercises((p) => p.filter((e) => e.id !== ex.id))}
                      hitSlop={14}
                      accessibilityLabel={`Hapus ${ex.name}`}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.danger} />
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.targetRow}>
                  <AppText variant="labelSm" color={colors.onSurfaceMuted} style={{ flex: 1 }}>
                    Target set
                  </AppText>
                  {editing ? (
                    <View style={styles.stepper}>
                      <Pressable
                        onPress={() => adjustSets(ex.id, -1)}
                        style={styles.stepBtn}
                        hitSlop={8}
                        accessibilityLabel={`Kurangi target set ${ex.name}`}
                      >
                        <Ionicons name="remove" size={16} color={colors.onSurface} />
                      </Pressable>
                      <AppText variant="monoSemiBold" size={15} style={{ minWidth: 24, textAlign: 'center' }}>
                        {ex.targetSets}
                      </AppText>
                      <Pressable
                        onPress={() => adjustSets(ex.id, 1)}
                        style={styles.stepBtn}
                        hitSlop={8}
                        accessibilityLabel={`Tambah target set ${ex.name}`}
                      >
                        <Ionicons name="add" size={16} color={colors.onSurface} />
                      </Pressable>
                    </View>
                  ) : (
                    <Badge label={`${ex.targetSets} × ${ex.targetReps}`} color={colors.primary} />
                  )}

                  {editing ? (
                    <View style={styles.reorder}>
                      <Pressable
                        onPress={() => move(index, -1)}
                        hitSlop={12}
                        accessibilityLabel={`Geser ${ex.name} ke atas`}
                      >
                        <Ionicons name="chevron-up" size={18} color={colors.onSurfaceMuted} />
                      </Pressable>
                      <Pressable
                        onPress={() => move(index, 1)}
                        hitSlop={12}
                        accessibilityLabel={`Geser ${ex.name} ke bawah`}
                      >
                        <Ionicons name="chevron-down" size={18} color={colors.onSurfaceMuted} />
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              </Card>
            ))
          )}

          {editing ? (
            <Button
              label="Tambah gerakan"
              variant="secondary"
              icon="add"
              onPress={() => setPickerOpen(true)}
              full
            />
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>
        {editing ? (
          <Button label="Simpan Routine" onPress={save} disabled={!canSave} size="lg" full />
        ) : (
          <Button label="Mulai Latihan" icon="play" onPress={startSession} size="lg" full />
        )}
      </View>

      <ExercisePicker
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(exercise) => {
          setExercises((prev) => [
            ...prev,
            {
              id: uid('re'),
              exerciseId: exercise.id,
              name: exercise.name,
              muscle: exercise.muscle,
              targetSets: 3,
              targetReps: '8-12',
            },
          ]);
          setPickerOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBase },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.page,
    paddingBottom: space.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
    backgroundColor: colors.bgBase,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  indexBadge: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
    backgroundColor: colors.primary + '1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.surface2,
    borderRadius: radius.sm,
    padding: 2,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: radius.sm - 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface1,
  },
  reorder: { flexDirection: 'row', gap: space.xs },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.page,
    paddingTop: space.md,
    backgroundColor: colors.bgBase,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
});

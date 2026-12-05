import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Chip';
import { Input } from '@/components/Input';
import { EmptyState } from '@/components/EmptyState';
import { ExercisePicker } from '@/components/ExercisePicker';
import { useStore } from '@/store/StoreContext';
import { colors, radius, space } from '@/theme/tokens';
import { RoutineExercise } from '@/types';
import { estimateTemplateMinutes, uid } from '@/utils/format';

export default function TemplateDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const template = state.templates.find((t) => t.id === id);
  const isNew = id === 'new';
  const [name, setName] = React.useState(template?.name ?? '');
  const [focus, setFocus] = React.useState(template?.focus ?? 'Strength');
  const [weeks, setWeeks] = React.useState(String(template?.weeks ?? 8));
  const [exercises, setExercises] = React.useState<RoutineExercise[]>(template?.exercises ?? []);
  const [pickerOpen, setPickerOpen] = React.useState(false);

  if (!template && !isNew) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + space.xl, paddingHorizontal: space.page }]}>
        <EmptyState title="Template tidak ditemukan" actionLabel="Kembali" onAction={() => router.back()} />
      </View>
    );
  }

  const estimatedMinutes = estimateTemplateMinutes(exercises);

  const adjustSets = (exId: string, delta: number) => {
    setExercises((prev) =>
      prev.map((e) => (e.id === exId ? { ...e, targetSets: Math.max(1, Math.min(10, e.targetSets + delta)) } : e)),
    );
  };

  const save = () => {
    if (name.trim().length < 2) return;
    const next = {
      id: template?.id ?? uid('tpl'),
      name: name.trim(),
      focus,
      exercises,
      weeks: Math.max(1, Math.min(52, Math.round(Number(weeks)) || 8)),
      assigned: template?.assigned ?? 0,
      estimatedMinutes,
    };
    // templates live in seed data; persist through reset-safe store copy
    dispatch({ type: 'SAVE_TEMPLATE', payload: next });
    router.back();
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + space.sm }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={4} accessibilityLabel="Kembali">
          <Ionicons name="chevron-back" size={22} color={colors.onSurface} />
        </Pressable>
        <AppText variant="semiBold" size={16} style={{ flex: 1 }}>
          {isNew ? 'Program Template Baru' : template?.name}
        </AppText>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: space.page, paddingBottom: insets.bottom + 120, gap: space.lg, paddingTop: space.lg }}>
        {template ? (
          <Card style={{ gap: space.md }}>
            <View style={{ flexDirection: 'row', gap: space.xs }}>
              <Badge label={template.focus} color={colors.coachAccent} bg={colors.coachContainer} />
              <Badge label={`${template.weeks} minggu`} color={colors.onSurfaceMuted} />
              <Badge label={`${template.assigned} klien`} color={colors.success} />
            </View>
            <View style={styles.metricsRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  Gerakan
                </AppText>
                <AppText variant="monoBold" size={20}>
                  {exercises.length}
                </AppText>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  Estimasi
                </AppText>
                <AppText variant="monoBold" size={20}>
                  ~{estimatedMinutes}m
                </AppText>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  Durasi
                </AppText>
                <AppText variant="monoBold" size={20}>
                  {Number(weeks) || template.weeks}w
                </AppText>
              </View>
            </View>
          </Card>
        ) : null}

        <Input label="Nama program" value={name} onChangeText={setName} placeholder="cth. Hypertrophy Upper/Lower" />
        <Input label="Fokus" value={focus} onChangeText={setFocus} placeholder="Strength / Hypertrophy / Conditioning" />
        <Input label="Durasi (minggu)" value={weeks} onChangeText={setWeeks} keyboardType="number-pad" mono />

        <Card style={{ gap: space.sm }}>
          <View style={styles.between}>
            <View style={{ gap: 2 }}>
              <AppText variant="semiBold" size={14}>
                Gerakan ({exercises.length})
              </AppText>
              <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                Estimasi sesi ~{estimatedMinutes} menit
              </AppText>
            </View>
            <Pressable onPress={() => setPickerOpen(true)} style={styles.addBtn} hitSlop={6} accessibilityLabel="Tambah gerakan ke template">
              <Ionicons name="add" size={16} color={colors.coachAccent} />
              <AppText variant="semiBold" size={11} color={colors.coachAccent}>
                Tambah
              </AppText>
            </Pressable>
          </View>
          {exercises.length ? (
            exercises.map((ex) => (
              <View key={ex.id} style={styles.assignRow}>
                <View style={{ flex: 1, gap: 2 }}>
                  <AppText variant="bodyMd">{ex.name}</AppText>
                  <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                    {ex.muscle} · {ex.targetSets} set × {ex.targetReps}
                  </AppText>
                </View>
                <View style={styles.stepper}>
                  <Pressable onPress={() => adjustSets(ex.id, -1)} style={styles.stepBtn} hitSlop={8} accessibilityLabel={`Kurangi set ${ex.name}`}>
                    <Ionicons name="remove" size={14} color={colors.onSurface} />
                  </Pressable>
                  <AppText variant="monoSemiBold" size={13} style={{ minWidth: 18, textAlign: 'center' }}>
                    {ex.targetSets}
                  </AppText>
                  <Pressable onPress={() => adjustSets(ex.id, 1)} style={styles.stepBtn} hitSlop={8} accessibilityLabel={`Tambah set ${ex.name}`}>
                    <Ionicons name="add" size={14} color={colors.onSurface} />
                  </Pressable>
                </View>
                <Pressable
                  onPress={() => setExercises((prev) => prev.filter((e) => e.id !== ex.id))}
                  style={styles.removeBtn}
                  hitSlop={10}
                  accessibilityLabel={`Hapus ${ex.name}`}
                >
                  <Ionicons name="close" size={16} color={colors.danger} />
                </Pressable>
              </View>
            ))
          ) : (
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              Belum ada gerakan. Tekan Tambah.
            </AppText>
          )}
        </Card>

        <Card style={{ gap: space.sm }}>
          <AppText variant="semiBold" size={14}>
            Assign ke klien
          </AppText>
          {state.clients.map((c) => (
            <View key={c.id} style={styles.assignRow}>
              <View style={{ flex: 1 }}>
                <AppText variant="bodyMd">{c.name}</AppText>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  {c.program}
                </AppText>
              </View>
              <Pressable
                onPress={() =>
                  dispatch({ type: 'UPDATE_CLIENT', payload: { clientId: c.id, patch: { program: name || template?.name || 'Program baru' } } })
                }
                style={styles.assignBtn}
              >
                <AppText variant="semiBold" size={11} color={colors.coachAccent}>
                  Assign
                </AppText>
              </Pressable>
            </View>
          ))}
        </Card>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>
        <Button label="Simpan Template" onPress={save} disabled={name.trim().length < 2} size="lg" variant="coach" full />
      </View>

      <ExercisePicker
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(exercise) => {
          setExercises((prev) => [
            ...prev,
            {
              id: uid('te'),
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
  },
  iconBtn: { width: 40, height: 40, borderRadius: radius.base, alignItems: 'center', justifyContent: 'center' },
  metricsRow: { flexDirection: 'row' },
  assignRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.xs },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.coachContainer,
    borderRadius: radius.full,
    paddingHorizontal: space.md,
    paddingVertical: 6,
  },
  removeBtn: { padding: 6 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface2,
    borderRadius: radius.sm,
    padding: 2,
  },
  stepBtn: {
    width: 26,
    height: 26,
    borderRadius: radius.sm - 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface1,
  },
  assignBtn: {
    backgroundColor: colors.coachContainer,
    borderRadius: radius.full,
    paddingHorizontal: space.md,
    paddingVertical: 6,
  },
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

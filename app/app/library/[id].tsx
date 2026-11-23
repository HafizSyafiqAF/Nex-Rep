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
import { useStore } from '@/store/StoreContext';
import { colors, radius, space } from '@/theme/tokens';
import { uid } from '@/utils/format';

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

  if (!template && !isNew) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + space.xl, paddingHorizontal: space.page }]}>
        <EmptyState title="Template tidak ditemukan" actionLabel="Kembali" onAction={() => router.back()} />
      </View>
    );
  }

  const save = () => {
    if (name.trim().length < 2) return;
    const next = {
      id: template?.id ?? uid('tpl'),
      name: name.trim(),
      focus,
      exercises: template?.exercises ?? 0,
      weeks: Number(weeks) || 8,
      assigned: template?.assigned ?? 0,
    };
    // templates live in seed data; persist through reset-safe store copy
    dispatch({ type: 'SAVE_TEMPLATE', payload: next });
    router.back();
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + space.sm }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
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
                  {template.exercises}
                </AppText>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  Durasi
                </AppText>
                <AppText variant="monoBold" size={20}>
                  {template.weeks}w
                </AppText>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  Klien
                </AppText>
                <AppText variant="monoBold" size={20}>
                  {template.assigned}
                </AppText>
              </View>
            </View>
          </Card>
        ) : null}

        <Input label="Nama program" value={name} onChangeText={setName} placeholder="cth. Hypertrophy Upper/Lower" />
        <Input label="Fokus" value={focus} onChangeText={setFocus} placeholder="Strength / Hypertrophy / Conditioning" />
        <Input label="Durasi (minggu)" value={weeks} onChangeText={setWeeks} keyboardType="number-pad" mono />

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

import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Badge, StatusDot } from '@/components/Chip';
import { Avatar, Metric, ProgressBar } from '@/components/Primitives';
import { Sheet } from '@/components/Sheet';
import { EmptyState } from '@/components/EmptyState';
import { PaywallSheet } from '@/components/PaywallSheet';
import { useStore } from '@/store/StoreContext';
import { colors, radius, space } from '@/theme/tokens';
import { ACTIVITY_META } from '@/utils/activity';
import { afterTouch, confirm } from '@/utils/dialog';

export default function ClientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [programOpen, setProgramOpen] = React.useState(false);
  const [paywall, setPaywall] = React.useState(false);
  const [note, setNote] = React.useState('');
  const [editingNote, setEditingNote] = React.useState(false);

  const client = state.clients.find((c) => c.id === id);

  if (!client) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + space.xl, paddingHorizontal: space.page }]}>
        <EmptyState title="Klien tidak ditemukan" actionLabel="Kembali" onAction={() => router.back()} />
      </View>
    );
  }

  const meta = ACTIVITY_META[client.activity];
  const isPro = state.account?.tier === 'pro';

  const saveNote = () => {
    if (note.trim()) {
      dispatch({ type: 'UPDATE_CLIENT', payload: { clientId: client.id, patch: { note: note.trim() } } });
    }
    setEditingNote(false);
  };

  const deleteClient = () => {
    confirm(
      'Hapus klien?',
      `${client.name} akan dihapus dari daftar klien aktif kamu.`,
      {
        confirmLabel: 'Hapus Klien',
        cancelLabel: 'Batal',
        destructive: true,
        onConfirm: () => {
          dispatch({ type: 'REMOVE_CLIENT', payload: client.id });
          afterTouch(() => router.back());
        },
      },
    );
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + space.sm }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={4} accessibilityLabel="Kembali">
          <Ionicons name="chevron-back" size={22} color={colors.onSurface} />
        </Pressable>
        <View style={{ flex: 1, gap: 1 }}>
          <AppText variant="semiBold" size={15}>
            {client.name}
          </AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <StatusDot color={meta.color} size={6} />
            <AppText variant="labelSm" size={11} color={colors.onSurfaceMuted}>
              {meta.label}
            </AppText>
          </View>
        </View>
        <Pressable
          style={styles.exportBtn}
          onPress={() => {
            if (!isPro && state.account?.tier === 'basic') {
              setPaywall(true);
            } else {
              router.push('/(coach)/profile');
            }
          }}
        >
          <Ionicons name="document-text-outline" size={15} color={colors.coachAccent} />
          <AppText variant="semiBold" size={12} color={colors.coachAccent}>
            Ekspor PDF
          </AppText>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: space.page, paddingBottom: insets.bottom + space.section, gap: space.lg, paddingTop: space.lg }}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.identityCard}>
          <Avatar initials={client.initials} size={56} />
          <View style={{ flex: 1, gap: 3 }}>
            <AppText variant="semiBold" size={16}>
              {client.name}
            </AppText>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              {client.program}
            </AppText>
            <View style={{ flexDirection: 'row', gap: space.xs, marginTop: 2 }}>
              <Badge label={`${client.streak} hari streak`} color={colors.primary} />
              <Badge label={`${client.adherence}% adherence`} color={client.adherence >= 90 ? colors.success : colors.warning} />
            </View>
          </View>
        </Card>

        <View>
          <AppText variant="semiBold" size={15} style={{ marginBottom: space.sm }}>
            Pinned Note
          </AppText>
          <Card style={{ gap: space.md, borderColor: colors.warning + '44' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Ionicons name="pin" size={14} color={colors.warning} />
              <AppText variant="labelSm" color={colors.warning}>
                Catatan coach
              </AppText>
            </View>
            {editingNote ? (
              <>
                <Input
                  value={note}
                  onChangeText={setNote}
                  placeholder={client.note}
                  multiline
                  autoFocus
                  style={styles.noteInput}
                />
                <Button label="Simpan catatan" size="md" onPress={saveNote} full />
              </>
            ) : (
              <AppText variant="bodyMd">{client.note}</AppText>
            )}
            {!editingNote ? (
              <Button
                label="Edit catatan"
                variant="ghost"
                icon="create-outline"
                onPress={() => {
                  setNote(client.note);
                  setEditingNote(true);
                }}
                full
              />
            ) : null}
          </Card>
        </View>

        <View>
          <AppText variant="semiBold" size={15} style={{ marginBottom: space.sm }}>
            Weekly Check-in
          </AppText>
          <Card style={{ gap: space.lg }}>
            <View style={styles.metricsRow}>
              <Metric label="Berat" value={client.checkIn.weight ? String(client.checkIn.weight) : '—'} unit="kg" />
              <View style={styles.vDivider} />
              <Metric label="Tidur" value={client.checkIn.sleep ? String(client.checkIn.sleep) : '—'} unit="jam" />
              <View style={styles.vDivider} />
              <Metric label="RPE" value={client.checkIn.rpe ? String(client.checkIn.rpe) : '—'} unit="/10" color={colors.warning} />
            </View>
            <View style={{ gap: space.sm }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  Kepatuhan program
                </AppText>
                <AppText variant="mono" size={12}>
                  {client.adherence}%
                </AppText>
              </View>
              <ProgressBar value={client.adherence} color={client.adherence >= 90 ? colors.success : colors.warning} />
            </View>
          </Card>
        </View>

        <View>
          <AppText variant="semiBold" size={15} style={{ marginBottom: space.sm }}>
            Video Form Check
          </AppText>
          {client.video ? (
            <Card style={{ gap: space.md }}>
              <View style={styles.videoPreview}>
                <Ionicons name="play-circle" size={44} color={colors.onSurface} />
                <View style={styles.videoBadge}>
                  <AppText variant="mono" size={11} color="#FFFFFF">
                    {client.video.duration}
                  </AppText>
                </View>
                {!isPro ? (
                  <View style={styles.lockOverlay}>
                    <Ionicons name="lock-closed" size={14} color={colors.premium} />
                    <AppText variant="semiBold" size={11} color={colors.premium}>
                      PRO
                    </AppText>
                  </View>
                ) : null}
              </View>
              <View style={{ gap: 2 }}>
                <AppText variant="semiBold" size={14}>
                  {client.video.title}
                </AppText>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  {client.video.date}
                </AppText>
              </View>
              <Button
                label={isPro ? 'Beri feedback' : 'Buka dengan Pro Coach'}
                variant={isPro ? 'coach' : 'premium'}
                onPress={() => (isPro ? router.push('/(coach)/library') : setPaywall(true))}
                full
              />
            </Card>
          ) : (
            <Card>
              <AppText variant="bodyMd" color={colors.onSurfaceMuted}>
                Belum ada video form check dari klien ini.
              </AppText>
            </Card>
          )}
        </View>

        <Button label="Assign Program Baru" icon="add-circle-outline" variant="coach" size="lg" onPress={() => setProgramOpen(true)} full />
        <Button label="Hapus Klien" icon="trash-outline" variant="danger" onPress={deleteClient} full />
      </ScrollView>

      <Sheet visible={programOpen} onClose={() => setProgramOpen(false)} title="Assign Program" subtitle={`Pilih template untuk ${client.name}`}>
        <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={{ gap: space.sm, paddingBottom: space.md }}>
          {state.templates.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => {
                dispatch({ type: 'UPDATE_CLIENT', payload: { clientId: client.id, patch: { program: t.name } } });
                setProgramOpen(false);
              }}
              style={({ pressed }) => [styles.templateRow, pressed && { backgroundColor: colors.surface2 }]}
            >
              <View style={styles.templateIcon}>
                <Ionicons name="albums-outline" size={18} color={colors.coachAccent} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="semiBold" size={14}>
                  {t.name}
                </AppText>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  {t.focus} · {t.weeks} minggu
                </AppText>
              </View>
              <Ionicons name="checkmark-circle-outline" size={22} color={colors.coachAccent} />
            </Pressable>
          ))}
        </ScrollView>
      </Sheet>

      <PaywallSheet
        visible={paywall}
        onClose={() => setPaywall(false)}
        role="coach"
        onUpgrade={() => {
          dispatch({ type: 'SET_TIER', payload: 'pro' });
          setPaywall(false);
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
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.coachContainer,
    borderRadius: radius.sm,
    paddingHorizontal: space.sm,
    paddingVertical: 8,
  },
  identityCard: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  noteInput: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  metricsRow: { flexDirection: 'row', alignItems: 'center' },
  vDivider: { width: 1, height: 34, backgroundColor: colors.outline, marginHorizontal: space.md },
  videoPreview: {
    height: 160,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoBadge: {
    position: 'absolute',
    bottom: space.sm,
    right: space.sm,
    backgroundColor: 'rgba(15,17,21,0.8)',
    borderRadius: radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  lockOverlay: {
    position: 'absolute',
    top: space.sm,
    right: space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.surface1,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.premium + '66',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  templateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.surface1,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.md,
    padding: space.md,
  },
  templateIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

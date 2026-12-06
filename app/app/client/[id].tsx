import React, { useEffect, useRef } from 'react';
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
import { exportClientReportPdf } from '@/services/exportPdf';
import { useStore } from '@/store/StoreContext';
import { colors, radius, space } from '@/theme/tokens';
import { ACTIVITY_META } from '@/utils/activity';
import { afterTouch, confirm, notify } from '@/utils/dialog';
import { estimateTemplateMinutes } from '@/utils/format';

export default function ClientDetailScreen() {
  const { id, focus } = useLocalSearchParams<{ id: string; focus?: string }>();
  const { state, dispatch } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [programOpen, setProgramOpen] = React.useState(false);
  const [paywall, setPaywall] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);
  const [note, setNote] = React.useState('');
  const [editingNote, setEditingNote] = React.useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const videoYRef = useRef(0);

  const client = state.clients.find((c) => c.id === id);

  useEffect(() => {
    if (focus !== 'video' || !client) return;
    const t = setTimeout(() => {
      if (videoYRef.current > 0) {
        scrollRef.current?.scrollTo({ y: Math.max(0, videoYRef.current - space.lg), animated: true });
      }
    }, 180);
    return () => clearTimeout(t);
  }, [focus, client]);

  if (!client) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + space.xl, paddingHorizontal: space.page }]}>
        <EmptyState title="Klien tidak ditemukan" actionLabel="Kembali" onAction={() => router.back()} />
      </View>
    );
  }

  const meta = ACTIVITY_META[client.activity];
  const isPro = state.account?.tier === 'pro';

  const handleExportPdf = async () => {
    if (!isPro) {
      setPaywall(true);
      return;
    }
    if (exporting) return;
    setExporting(true);
    try {
      const { shared } = await exportClientReportPdf(client, state.account);
      if (!shared) {
        notify('PDF dibuat', 'Berbagi file tidak didukung di platform ini.');
      }
    } catch (err) {
      console.error('[exportPdf] client report failed:', err);
      const detail = err instanceof Error && err.message ? `\n\n(${err.message})` : '';
      notify('Gagal ekspor PDF', `Terjadi kendala saat membuat laporan PDF. Coba lagi.${detail}`);
    } finally {
      setExporting(false);
    }
  };

  const markVideoReviewed = () => {
    if (!client.video) return;
    if (!isPro) {
      setPaywall(true);
      return;
    }
    dispatch({
      type: 'UPDATE_CLIENT',
      payload: { clientId: client.id, patch: { video: { ...client.video, pendingReview: false } } },
    });
    notify('Review selesai', `Video ${client.name} ditandai sudah direview.`);
  };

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
          style={[styles.exportBtn, exporting && { opacity: 0.6 }]}
          disabled={exporting}
          onPress={() => void handleExportPdf()}
          hitSlop={6}
          accessibilityLabel="Ekspor laporan klien ke PDF"
        >
          <Ionicons name="document-text-outline" size={15} color={colors.coachAccent} />
          <AppText variant="semiBold" size={12} color={colors.coachAccent}>
            {exporting ? 'Membuat...' : 'Ekspor PDF'}
          </AppText>
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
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
                <View style={{ flexDirection: 'row', gap: space.sm }}>
                  <Button label="Batal" variant="ghost" size="md" onPress={() => setEditingNote(false)} style={{ flex: 1 }} />
                  <Button label="Simpan catatan" size="md" onPress={saveNote} style={{ flex: 2 }} />
                </View>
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

        <View onLayout={(e) => { videoYRef.current = e.nativeEvent.layout.y; }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.sm }}>
            <AppText variant="semiBold" size={15}>
              Video Form Check
            </AppText>
            {client.video ? (
              <Badge
                label={client.video.pendingReview ? 'PENDING REVIEW' : 'SUDAH DIREVIEW'}
                color={client.video.pendingReview ? colors.warning : colors.success}
              />
            ) : null}
          </View>
          {client.video ? (
            <Card style={[{ gap: space.md }, focus === 'video' && { borderColor: colors.warning }]}>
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
              {client.video.pendingReview ? (
                <Button
                  label={isPro ? 'Tandai Sudah Direview' : 'Buka dengan Pro Coach'}
                  icon={isPro ? 'checkmark-circle-outline' : 'sparkles'}
                  variant={isPro ? 'coach' : 'premium'}
                  onPress={markVideoReviewed}
                  full
                />
              ) : (
                <Button
                  label="Review Selesai"
                  icon="checkmark-circle"
                  variant="secondary"
                  disabled
                  full
                />
              )}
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
        <ScrollView style={{ maxHeight: 400 }} contentContainerStyle={{ gap: space.sm, paddingBottom: space.md }}>
          {state.templates.map((t) => {
            const est = t.estimatedMinutes ?? estimateTemplateMinutes(t.exercises);
            return (
              <Pressable
                key={t.id}
                onPress={() => {
                  dispatch({ type: 'UPDATE_CLIENT', payload: { clientId: client.id, patch: { program: t.name } } });
                  setProgramOpen(false);
                }}
                style={({ pressed }) => [styles.templateCard, pressed && { backgroundColor: colors.surface2 }]}
              >
                <View style={styles.templateHead}>
                  <View style={styles.templateIcon}>
                    <Ionicons name="albums-outline" size={18} color={colors.coachAccent} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <AppText variant="semiBold" size={14}>
                      {t.name}
                    </AppText>
                    <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                      {t.focus} · {t.exercises.length} gerakan · ~{est} mnt · {t.weeks} minggu
                    </AppText>
                  </View>
                  <Ionicons name="checkmark-circle-outline" size={22} color={colors.coachAccent} />
                </View>
                {t.exercises.length ? (
                  <View style={styles.templateExercises}>
                    {t.exercises.map((ex) => (
                      <View key={ex.id} style={styles.templateExRow}>
                        <View style={styles.exDot} />
                        <AppText variant="labelSm" style={{ flex: 1 }} numberOfLines={1}>
                          {ex.name}
                        </AppText>
                        <AppText variant="mono" size={11} color={colors.onSurfaceMuted}>
                          {ex.targetSets}×{ex.targetReps}
                        </AppText>
                      </View>
                    ))}
                  </View>
                ) : (
                  <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                    Belum ada gerakan di template ini
                  </AppText>
                )}
              </Pressable>
            );
          })}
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
  templateCard: {
    backgroundColor: colors.surface1,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.md,
    padding: space.md,
    gap: space.sm,
  },
  templateHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  templateExercises: {
    borderTopWidth: 1,
    borderTopColor: colors.outline,
    paddingTop: space.sm,
    gap: 4,
  },
  templateExRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  exDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.coachAccent },
  templateIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

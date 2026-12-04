import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Avatar, ProgressBar, SectionHeader } from '@/components/Primitives';
import { StatusDot } from '@/components/Chip';
import { Sheet } from '@/components/Sheet';
import { useStore } from '@/store/StoreContext';
import { coachMetrics } from '@/store/selectors';
import { colors, radius, space } from '@/theme/tokens';
import { ACTIVITY_META } from '@/utils/activity';

export default function CoachDashboard() {
  const { state } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = state.account;
  const [pendingOpen, setPendingOpen] = useState(false);
  const metrics = useMemo(() => coachMetrics(state), [state]);
  const pendingClients = useMemo(
    () => state.clients.filter((c) => c.video?.pendingReview),
    [state.clients],
  );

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
        <View style={styles.between}>
          <View style={{ gap: 2 }}>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
            </AppText>
            <AppText variant="headlineLg" size={24}>
              My Clients
            </AppText>
          </View>
          <Pressable onPress={() => router.push('/(coach)/profile')}>
            <Avatar initials={account.initials} color={colors.coachAccent} textColor={colors.onPrimary} />
          </Pressable>
        </View>

        <Card style={styles.metricsRow}>
          <View style={{ flex: 1, gap: 3 }}>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              Active
            </AppText>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
              <AppText variant="monoBold" size={22}>
                {metrics.active}
              </AppText>
              <AppText variant="mono" size={12} color={colors.onSurfaceMuted}>
                /{metrics.total}
              </AppText>
            </View>
          </View>
          <View style={styles.vDivider} />
          <Pressable
            style={{ flex: 1, gap: 3 }}
            onPress={() => setPendingOpen(true)}
            hitSlop={8}
            accessibilityLabel={`Lihat ${metrics.pending} video menunggu review`}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                Pending
              </AppText>
              <Ionicons name="chevron-forward" size={12} color={colors.warning} />
            </View>
            <AppText variant="monoBold" size={22} color={colors.warning}>
              {metrics.pending}
            </AppText>
          </Pressable>
          <View style={styles.vDivider} />
          <View style={{ flex: 1, gap: 3 }}>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              Missed
            </AppText>
            <AppText variant="monoBold" size={22} color={colors.danger}>
              {metrics.attention}
            </AppText>
          </View>
        </Card>

        <Card style={{ gap: space.md, borderColor: colors.coachAccent + '44' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Ionicons name="pulse" size={16} color={colors.coachAccent} />
            <AppText variant="semiBold" size={14} color={colors.coachAccent}>
              Adherence Overview
            </AppText>
          </View>
          <AppText variant="bodyMd" color={colors.onSurfaceMuted}>
            {metrics.updatedToday} klien update hari ini, {metrics.pending} video menunggu review.
          </AppText>
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <Pressable
              onPress={() => router.push('/(coach)/clients')}
              style={[styles.quickBtn, { backgroundColor: colors.coachAccent }]}
            >
              <Ionicons name="people" size={15} color={colors.onPrimary} />
              <AppText variant="semiBold" size={12} color={colors.onPrimary}>
                Lihat Klien
              </AppText>
            </Pressable>
            <Pressable
              onPress={() => router.push('/(coach)/library')}
              style={[styles.quickBtn, { backgroundColor: colors.surface2 }]}
            >
              <Ionicons name="library" size={15} color={colors.onSurface} />
              <AppText variant="semiBold" size={12} color={colors.onSurface}>
                Library
              </AppText>
            </Pressable>
          </View>
        </Card>

        <View>
          <SectionHeader title="Klien Aktif" action="Semua" onAction={() => router.push('/(coach)/clients')} />
          <View style={{ gap: space.sm }}>
            {state.clients.map((c) => {
              const meta = ACTIVITY_META[c.activity];
              return (
                <Pressable key={c.id} onPress={() => router.push(`/client/${c.id}`)}>
                  <Card style={styles.clientCard}>
                    <View style={{ position: 'relative' }}>
                      <Avatar initials={c.initials} size={44} />
                      <View style={styles.dotWrap}>
                        <StatusDot color={meta.color} />
                      </View>
                    </View>
                    <View style={{ flex: 1, gap: 4 }}>
                      <AppText variant="semiBold" size={14} numberOfLines={1}>
                        {c.name}
                      </AppText>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
                        <StatusDot color={meta.color} size={6} />
                        <AppText variant="labelSm" size={11} color={meta.color === colors.outline ? colors.onSurfaceMuted : meta.color}>
                          {meta.label}
                        </AppText>
                        <AppText variant="labelSm" size={11} color={colors.onSurfaceMuted}>
                          · {c.lastUpdate}
                        </AppText>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                        <View style={{ flex: 1 }}>
                          <ProgressBar
                            value={c.adherence}
                            height={4}
                            color={c.adherence >= 90 ? colors.success : c.adherence >= 70 ? colors.warning : colors.danger}
                          />
                        </View>
                        <AppText variant="mono" size={10} color={colors.onSurfaceMuted}>
                          {c.adherence}%
                        </AppText>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={colors.onSurfaceMuted} />
                  </Card>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <Sheet
        visible={pendingOpen}
        onClose={() => setPendingOpen(false)}
        title="Menunggu Review Video"
        subtitle={`${pendingClients.length} video form check belum direview`}
      >
        {pendingClients.length ? (
          <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={{ gap: space.sm, paddingBottom: space.md }}>
            {pendingClients.map((c) => (
              <View key={c.id} style={styles.pendingRow}>
                <Avatar initials={c.initials} size={40} />
                <View style={{ flex: 1, gap: 2 }}>
                  <AppText variant="semiBold" size={14} numberOfLines={1}>
                    {c.name}
                  </AppText>
                  <AppText variant="labelSm" color={colors.onSurfaceMuted} numberOfLines={1}>
                    {c.video?.title} · {c.video?.duration}
                  </AppText>
                  <AppText variant="labelSm" size={11} color={colors.warning}>
                    {c.video?.date}
                  </AppText>
                </View>
                <Button
                  label="Review"
                  variant="coach"
                  size="md"
                  onPress={() => {
                    setPendingOpen(false);
                    setTimeout(() => router.push({ pathname: '/client/[id]', params: { id: c.id, focus: 'video' } }), 120);
                  }}
                />
              </View>
            ))}
          </ScrollView>
        ) : (
          <View style={{ alignItems: 'center', paddingVertical: space.xl, gap: space.sm }}>
            <Ionicons name="checkmark-circle-outline" size={30} color={colors.success} />
            <AppText variant="bodyMd" color={colors.onSurfaceMuted}>
              Semua video form check sudah direview.
            </AppText>
          </View>
        )}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBase },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  metricsRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.lg },
  vDivider: { width: 1, height: 32, backgroundColor: colors.outline, marginHorizontal: space.md },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    height: 42,
    borderRadius: radius.md,
  },
  clientCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: space.md,
  },
  dotWrap: { position: 'absolute', right: -1, bottom: -1, borderWidth: 2, borderColor: colors.surface1, borderRadius: 6 },
});

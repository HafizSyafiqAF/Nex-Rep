import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip, StatusDot, Badge } from '@/components/Chip';
import { Avatar, ProgressBar } from '@/components/Primitives';
import { Sheet } from '@/components/Sheet';
import { SkeletonList } from '@/components/Skeleton';
import { PaywallSheet } from '@/components/PaywallSheet';
import { useStore } from '@/store/StoreContext';
import { clientQuota } from '@/store/selectors';
import { ClientActivity } from '@/types';
import { colors, fonts, radius, space } from '@/theme/tokens';
import { uid } from '@/utils/format';
import { ACTIVITY_META } from '@/utils/activity';
import { notify } from '@/utils/dialog';

const FILTERS: { key: ClientActivity | 'all'; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'just_updated', label: 'Just Updated' },
  { key: 'idle', label: 'Idle' },
  { key: 'needs_attention', label: 'Needs Attention' },
];

export default function ClientsScreen() {
  const { state, dispatch } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ClientActivity | 'all'>('all');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [paywall, setPaywall] = useState(false);
  const [newName, setNewName] = useState('');
  const quota = clientQuota(state);

  const filtered = useMemo(
    () =>
      state.clients.filter((c) => {
        const matchFilter = filter === 'all' || c.activity === filter;
        const matchQuery = c.name.toLowerCase().includes(query.toLowerCase());
        return matchFilter && matchQuery;
      }),
    [state.clients, filter, query],
  );

  const openInvite = () => {
    if (quota.reached && state.account?.tier === 'basic') {
      setPaywall(true);
      return;
    }
    setInviteOpen(true);
  };

  const inviteClient = () => {
    if (newName.trim().length < 2) return;
    const initials = newName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
    dispatch({
      type: 'ADD_CLIENT',
      payload: {
        id: uid('cl'),
        name: newName.trim(),
        initials,
        activity: 'idle',
        lastUpdate: 'baru saja',
        adherence: 0,
        streak: 0,
        program: 'Belum di-assign',
        note: 'Klien baru — belum ada catatan.',
        checkIn: { weight: 0, sleep: 0, rpe: 0 },
        video: null,
      },
    });
    setNewName('');
    setInviteOpen(false);
    notify('Undangan dibuat', 'Bagikan kode undangan ke klien untuk menghubungkan akun.');
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + space.lg,
          paddingBottom: space.section + space.navHeight + 40,
          paddingHorizontal: space.page,
          gap: space.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.between}>
          <View style={{ gap: 2 }}>
            <AppText variant="headlineLg" size={24}>
              Clients
            </AppText>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              {state.clients.length} klien terdaftar
            </AppText>
          </View>
          <Badge
            label={quota.limit === Infinity ? 'Unlimited' : `${quota.used}/${quota.limit} kuota`}
            color={quota.reached ? colors.warning : colors.coachAccent}
          />
        </View>

        <View style={styles.search}>
          <Ionicons name="search" size={16} color={colors.onSurfaceMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cari klien..."
            placeholderTextColor={colors.onSurfaceMuted}
            style={styles.searchInput}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
          {FILTERS.map((f) => (
            <Chip
              key={f.key}
              label={f.label}
              active={filter === f.key}
              accent={colors.coachAccent}
              onPress={() => setFilter(f.key)}
            />
          ))}
        </ScrollView>

        {!state.hydrated ? (
          <SkeletonList count={4} />
        ) : (
        <View style={{ gap: space.sm }}>
          {filtered.map((c) => {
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
                  <View style={{ flex: 1, gap: 3 }}>
                    <AppText variant="semiBold" size={14}>
                      {c.name}
                    </AppText>
                    <AppText variant="labelSm" size={11} color={colors.onSurfaceMuted} numberOfLines={1}>
                      {c.program}
                    </AppText>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: 2 }}>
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
                  {c.video?.pendingReview ? (
                    <View style={styles.videoFlag}>
                      <Ionicons name="videocam" size={14} color={colors.warning} />
                    </View>
                  ) : null}
                  <Ionicons name="chevron-forward" size={16} color={colors.onSurfaceMuted} />
                </Card>
              </Pressable>
            );
          })}
          {filtered.length === 0 ? (
            <View style={{ paddingVertical: space.section, alignItems: 'center', gap: space.sm }}>
              <Ionicons name="people-outline" size={28} color={colors.onSurfaceMuted} />
              <AppText variant="bodyMd" color={colors.onSurfaceMuted}>
                Tidak ada klien dengan filter ini.
              </AppText>
            </View>
          ) : null}
        </View>
        )}
      </ScrollView>

      <Pressable style={styles.fab} onPress={openInvite} accessibilityLabel="Undang klien baru">
        <Ionicons name="person-add" size={24} color={colors.onPrimary} />
      </Pressable>

      <Sheet visible={inviteOpen} onClose={() => setInviteOpen(false)} title="Undang Klien" subtitle="Klien memasukkan kode ini di menu My Coach">
        <View style={{ gap: space.md }}>
          <View style={styles.codeBox}>
            <AppText variant="monoBold" size={22} color={colors.coachAccent}>
              {state.account?.coachCode}
            </AppText>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              Kode undangan kamu
            </AppText>
            <View style={styles.codeActions}>
              <Button
                label="Salin"
                icon="copy-outline"
                variant="secondary"
                size="md"
                style={{ flex: 1 }}
                onPress={async () => {
                  const code = state.account?.coachCode;
                  if (!code) return;
                  await Clipboard.setStringAsync(code);
                  notify('Kode disalin', `${code} sudah ada di clipboard.`);
                }}
              />
              <Button
                label="Bagikan"
                icon="share-social-outline"
                variant="coach"
                size="md"
                style={{ flex: 1 }}
                onPress={() => {
                  const code = state.account?.coachCode;
                  if (!code) return;
                  void Share.share({
                    message: `Gabung program latihanku di NexRep! Masukkan kode undangan ${code} di menu My Coach.`,
                  });
                }}
              />
            </View>
          </View>
          <View style={{ height: 1, backgroundColor: colors.outline }} />
          <AppText variant="labelSm" color={colors.onSurfaceMuted}>
            Atau tambahkan klien secara manual
          </AppText>
          <TextInput
            value={newName}
            onChangeText={setNewName}
            placeholder="Nama klien"
            placeholderTextColor={colors.onSurfaceMuted}
            style={styles.inviteInput}
          />
          <Button label="Buat Undangan" onPress={inviteClient} disabled={newName.trim().length < 2} variant="coach" full />
        </View>
      </Sheet>

      <PaywallSheet
        visible={paywall}
        onClose={() => setPaywall(false)}
        role="coach"
        onUpgrade={() => {
          dispatch({ type: 'SET_TIER', payload: 'pro' });
          setPaywall(false);
          setInviteOpen(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBase },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.surface1,
    borderRadius: radius.base,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: space.md,
    height: 46,
  },
  searchInput: { flex: 1, color: colors.onSurface, fontFamily: fonts.regular, fontSize: 14 },
  clientCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  dotWrap: { position: 'absolute', right: -1, bottom: -1, borderWidth: 2, borderColor: colors.surface1, borderRadius: 6 },
  videoFlag: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    backgroundColor: colors.warning + '1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    right: space.page,
    bottom: space.navHeight + space.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.coachAccent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.coachAccent,
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  codeBox: {
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.coachAccent + '55',
    padding: space.lg,
    alignItems: 'center',
    gap: space.sm,
  },
  codeActions: {
    flexDirection: 'row',
    gap: space.sm,
    width: '100%',
    marginTop: space.xs,
  },
  inviteInput: {
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.base,
    color: colors.onSurface,
    paddingHorizontal: space.md,
    height: 48,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
});

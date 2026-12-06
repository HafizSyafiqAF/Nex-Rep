import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Switch, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Chip';
import { Input } from '@/components/Input';
import { Avatar, SectionHeader } from '@/components/Primitives';
import { PaywallSheet } from '@/components/PaywallSheet';
import { Sheet } from '@/components/Sheet';
import { useStore } from '@/store/StoreContext';
import { totalStats } from '@/store/selectors';
import { fadeOut } from '@/theme/motion';
import { colors, motion, radius, space } from '@/theme/tokens';
import {
  formatVolume,
  fromDisplayWeight,
  parseDecimalInput,
  sanitizeDecimalInput,
  toDisplayWeight,
} from '@/utils/format';
import { notify } from '@/utils/dialog';

export default function TraineeProfile() {
  const { state, dispatch, logout } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = state.account;
  const unit = account?.unit ?? 'kg';
  const stats = totalStats(state.sessions);

  const [weight, setWeight] = useState(
    account?.weightKg ? String(toDisplayWeight(account.weightKg, unit)) : '',
  );
  const [height, setHeight] = useState(String(account?.heightCm ?? ''));
  const [paywall, setPaywall] = useState(false);
  const [coachSheet, setCoachSheet] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const switchingRef = useRef(false);

  useEffect(() => {
    if (account?.weightKg) {
      setWeight(String(toDisplayWeight(account.weightKg, unit)));
    }
  }, [unit, account?.weightKg]);

  const saveBiometrics = () => {
    if (!account) return;
    const parsedWeight = parseDecimalInput(weight) ?? 0;
    const parsedHeight = Number(height);
    const weightKg = parsedWeight > 0 ? fromDisplayWeight(parsedWeight, unit) : 0;
    if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 400) {
      notify('Berat tidak valid', `Masukkan berat badan yang wajar (${unit}).`);
      return;
    }
    if (!Number.isFinite(parsedHeight) || parsedHeight < 100 || parsedHeight > 250) {
      notify('Tinggi tidak valid', 'Masukkan tinggi badan antara 100–250 cm.');
      return;
    }
    dispatch({
      type: 'UPDATE_ACCOUNT',
      payload: {
        weightKg,
        heightCm: Math.round(parsedHeight),
      },
    });
    notify('Tersimpan', 'Data biometrik diperbarui.');
  };

  const linkCoach = () => {
    if (inviteCode.trim().length < 4) return;
    dispatch({
      type: 'UPDATE_ACCOUNT',
      payload: { myCoach: { name: 'Coach Reza Fadillah', code: inviteCode.trim().toUpperCase() } },
    });
    setCoachSheet(false);
    setInviteCode('');
  };

  if (!account) return null;

  const isCoachViewing = account.role === 'coach';

  const switchToCoach = () => {
    if (switchingRef.current) return;
    switchingRef.current = true;
    fadeOut(screenOpacity, motion.modeSwitch).start(() => {
      dispatch({ type: 'SET_VIEW_AS_TRAINEE', payload: false });
      router.replace('/dashboard');
    });
  };

  return (
    <Animated.View style={[styles.root, { opacity: screenOpacity }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + space.lg,
          paddingBottom: space.section + space.navHeight,
          paddingHorizontal: space.page,
          gap: space.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.identity}>
          <Avatar
            initials={account.initials}
            size={68}
            color={isCoachViewing ? colors.coachAccent : colors.primary}
            textColor={colors.onPrimary}
          />
          <View style={{ gap: 3, flex: 1 }}>
            <AppText variant="headlineMd" size={20}>
              {account.name}
            </AppText>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              @{account.username} · ID {account.id.slice(-6).toUpperCase()}
            </AppText>
            <Badge
              label={account.tier === 'pro' ? 'PRO LIFTER' : 'BASIC'}
              color={account.tier === 'pro' ? colors.premium : colors.onSurfaceMuted}
            />
          </View>
        </View>

        <Card style={styles.statCard}>
          <View style={{ alignItems: 'center', flex: 1, gap: 2 }}>
            <AppText variant="monoBold" size={20} color={colors.primary}>
              {stats.count}
            </AppText>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              Total Sesi
            </AppText>
          </View>
          <View style={styles.vDivider} />
          <View style={{ alignItems: 'center', flex: 1, gap: 2 }}>
            <AppText variant="monoBold" size={20}>
              {formatVolume(stats.volume, unit)}
            </AppText>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              Total Volume ({unit})
            </AppText>
          </View>
          <View style={styles.vDivider} />
          <View style={{ alignItems: 'center', flex: 1, gap: 2 }}>
            <AppText variant="monoBold" size={20} color={colors.premium}>
              {state.sessions.reduce((n, s) => n + s.prs.length, 0)}
            </AppText>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              Total PR
            </AppText>
          </View>
        </Card>

        <View>
          <SectionHeader title="Biometrik" />
          <Card style={{ gap: space.md }}>
            <View style={{ flexDirection: 'row', gap: space.md }}>
              <Input
                label={`Berat (${unit})`}
                value={weight}
                onChangeText={(t) => setWeight(sanitizeDecimalInput(t))}
                keyboardType="decimal-pad"
                containerStyle={{ flex: 1 }}
                mono
              />
              <Input label="Tinggi (cm)" value={height} onChangeText={setHeight} keyboardType="number-pad" containerStyle={{ flex: 1 }} mono />
            </View>
            <View style={styles.switchRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="labelLg">Unit beban</AppText>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  {account.unit === 'kg' ? 'Kilogram (metrik)' : 'Pound (imperial)'}
                </AppText>
              </View>
              <View style={styles.segment}>
                {(['kg', 'lbs'] as const).map((u) => (
                  <Pressable
                    key={u}
                    onPress={() => dispatch({ type: 'UPDATE_ACCOUNT', payload: { unit: u } })}
                    style={[styles.segmentItem, account.unit === u && { backgroundColor: colors.primary }]}
                  >
                    <AppText variant="semiBold" size={12} color={account.unit === u ? colors.onPrimary : colors.onSurfaceMuted}>
                      {u}
                    </AppText>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.switchRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="labelLg">Haptic feedback</AppText>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  Getar saat set selesai & anti-typo
                </AppText>
              </View>
              <Switch
                value={account.hapticEnabled}
                onValueChange={(v) => dispatch({ type: 'UPDATE_ACCOUNT', payload: { hapticEnabled: v } })}
                trackColor={{ true: colors.primary, false: colors.surface2 }}
                thumbColor="#FFFFFF"
              />
            </View>
            <Button label="Simpan Biometrik" variant="secondary" onPress={saveBiometrics} full />
          </Card>
        </View>

        <View>
          <SectionHeader title="My Coach" />
          <Card style={{ gap: space.md }}>
            {account.myCoach ? (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                  <Avatar initials="RF" size={40} color={colors.coachAccent} textColor={colors.onPrimary} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <AppText variant="semiBold" size={14}>
                      {account.myCoach.name}
                    </AppText>
                    <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                      Kode {account.myCoach.code}
                    </AppText>
                  </View>
                  <Badge label="TERHUBUNG" color={colors.success} />
                </View>
                <Button
                  label="Putuskan koneksi"
                  variant="ghost"
                  onPress={() => dispatch({ type: 'UPDATE_ACCOUNT', payload: { myCoach: null } })}
                  full
                />
              </>
            ) : (
              <>
                <AppText variant="bodyMd" color={colors.onSurfaceMuted}>
                  Belum terhubung dengan coach. Masukkan kode undangan dari coach kamu.
                </AppText>
                <Button label="Hubungkan Coach" icon="link-outline" onPress={() => setCoachSheet(true)} full />
              </>
            )}
          </Card>
        </View>

        <View>
          <SectionHeader title="Langganan" />
          <Pressable onPress={() => (account.tier === 'pro' ? null : setPaywall(true))}>
            <Card style={[styles.premiumCard, { borderColor: colors.premium + '66' }]}>
              <View style={styles.premiumIcon}>
                <Ionicons name="sparkles" size={18} color={colors.onPrimary} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="semiBold" size={14} color={colors.premium}>
                  {account.tier === 'pro' ? 'Pro Lifter aktif' : 'Upgrade ke Pro Lifter'}
                </AppText>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  {account.tier === 'pro' ? 'Semua fitur terbuka' : 'Routine tanpa batas + rest timer pintar'}
                </AppText>
              </View>
              <Ionicons name={account.tier === 'pro' ? 'checkmark-circle' : 'chevron-forward'} size={18} color={account.tier === 'pro' ? colors.success : colors.onSurfaceMuted} />
            </Card>
          </Pressable>
        </View>

        {isCoachViewing ? (
          <Button
            label="Kembali ke Coach Mode"
            icon="swap-horizontal"
            variant="secondary"
            onPress={switchToCoach}
            full
          />
        ) : null}

        <Button label="Keluar" variant="ghost" icon="log-out-outline" onPress={logout} full />
      </ScrollView>

      <Sheet visible={coachSheet} onClose={() => setCoachSheet(false)} title="Hubungkan Coach" subtitle="Masukkan kode undangan 8 karakter dari coach kamu">
        <View style={{ gap: space.md }}>
          <Input label="Kode undangan" placeholder="REZA-9F2K" value={inviteCode} onChangeText={setInviteCode} autoCapitalize="characters" mono />
          <Button label="Hubungkan" onPress={linkCoach} disabled={inviteCode.trim().length < 4} full />
        </View>
      </Sheet>

      <PaywallSheet
        visible={paywall}
        onClose={() => setPaywall(false)}
        role="trainee"
        onUpgrade={() => {
          dispatch({ type: 'SET_TIER', payload: 'pro' });
          setPaywall(false);
        }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBase },
  identity: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  statCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.lg },
  vDivider: { width: 1, height: 34, backgroundColor: colors.outline },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.xs },
  segment: { flexDirection: 'row', backgroundColor: colors.surface2, borderRadius: radius.sm, padding: 2 },
  segmentItem: {
    paddingHorizontal: space.md,
    paddingVertical: 6,
    borderRadius: radius.sm - 2,
    minWidth: 44,
    alignItems: 'center',
  },
  premiumCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  premiumIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.premium,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

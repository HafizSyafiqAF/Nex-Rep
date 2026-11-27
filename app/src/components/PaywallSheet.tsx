import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { Button } from './Button';
import { Sheet } from './Sheet';
import { colors, radius, space } from '@/theme/tokens';

const TRAINEE_PERKS = [
  'Smart Routine tanpa batas',
  'Bodyweight & Progress Photo Tracker',
  'Smart Rest Timer per gerakan',
  'Kalkulator RPE / RIR',
];

const COACH_PERKS = [
  'Klien aktif tanpa batas',
  'Video Form Check dari klien',
  'Logo / watermark kustom di PDF',
  'Prioritas support',
];

export function PaywallSheet({
  visible,
  onClose,
  onUpgrade,
  role,
}: {
  visible: boolean;
  onClose: () => void;
  onUpgrade: () => void;
  role: 'trainee' | 'coach';
}) {
  const perks = role === 'coach' ? COACH_PERKS : TRAINEE_PERKS;
  const title = role === 'coach' ? 'Pro Coach' : 'Pro Lifter';
  const price = role === 'coach' ? 'Rp129.000' : 'Rp49.000';

  return (
    <Sheet visible={visible} onClose={onClose} title={`Upgrade ke ${title}`} subtitle="Buka semua fitur tanpa batas. Batalkan kapan saja.">
      <View style={{ gap: space.md }}>
        <View style={styles.priceBox}>
          <View style={{ gap: 2 }}>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              Bulanan
            </AppText>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <AppText variant="monoBold" size={28} color={colors.premium}>
                {price}
              </AppText>
              <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                /bulan
              </AppText>
            </View>
          </View>
          <View style={styles.premiumBadge}>
            <Ionicons name="sparkles" size={12} color={colors.onPrimary} />
            <AppText variant="semiBold" size={11} color={colors.onPrimary}>
              PRO
            </AppText>
          </View>
        </View>

        <View style={{ gap: space.sm }}>
          {perks.map((perk) => (
            <View key={perk} style={styles.perkRow}>
              <View style={styles.check}>
                <Ionicons name="checkmark" size={12} color={colors.onPrimary} />
              </View>
              <AppText variant="bodyMd" style={{ flex: 1 }}>
                {perk}
              </AppText>
            </View>
          ))}
        </View>

        <Button label={`Aktifkan ${title}`} variant="premium" size="lg" full onPress={onUpgrade} icon="sparkles" />
        <Button label="Nanti saja" variant="ghost" onPress={onClose} full />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  priceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.premium + '55',
    padding: space.lg,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.premium,
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  perkRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  check: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

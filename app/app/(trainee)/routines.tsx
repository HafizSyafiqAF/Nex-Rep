import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { SectionHeader } from '@/components/Primitives';
import { PaywallSheet } from '@/components/PaywallSheet';
import { useStore } from '@/store/StoreContext';
import { routineQuota } from '@/store/selectors';
import { colors, radius, space } from '@/theme/tokens';
import { formatShortDate } from '@/utils/format';

export default function RoutinesScreen() {
  const { state, dispatch } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [paywall, setPaywall] = useState(false);
  const quota = routineQuota(state);

  const createNew = () => {
    if (quota.reached) {
      setPaywall(true);
      return;
    }
    router.push('/routine/new');
  };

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
            <AppText variant="headlineLg" size={24}>
              Routines
            </AppText>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              Smart Routine Creator
            </AppText>
          </View>
          <Badge
            label={quota.limit === Infinity ? 'Unlimited' : `${quota.used}/${quota.limit}`}
            color={quota.reached ? colors.premium : colors.primary}
          />
        </View>

        <Button label="Buat Smart Routine" icon="add" onPress={createNew} size="lg" full />

        {quota.reached && state.account?.tier === 'basic' ? (
          <Pressable onPress={() => setPaywall(true)}>
            <Card style={[styles.premiumCard, { borderColor: colors.premium + '66' }]}>
              <Ionicons name="sparkles" size={18} color={colors.premium} />
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="semiBold" size={13} color={colors.premium}>
                  Kuota Basic tercapai
                </AppText>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  Pro Lifter membuka routine tanpa batas
                </AppText>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.onSurfaceMuted} />
            </Card>
          </Pressable>
        ) : null}

        {state.routines.length === 0 ? (
          <EmptyState
            title="Belum ada routine"
            body="Susun gerakan favoritmu jadi template latihan yang bisa dipakai berulang."
            actionLabel="Buat sekarang"
            onAction={createNew}
          />
        ) : (
          <View style={{ gap: space.md }}>
            <SectionHeader title={`${state.routines.length} Tersimpan`} />
            {state.routines.map((r) => {
              const totalSets = r.exercises.reduce((n, e) => n + e.targetSets, 0);
              return (
                <Pressable key={r.id} onPress={() => router.push(`/routine/${r.id}`)}>
                  <Card style={{ gap: space.md }}>
                    <View style={styles.between}>
                      <View style={{ gap: 2, flex: 1 }}>
                        <AppText variant="semiBold" size={16}>
                          {r.name}
                        </AppText>
                        <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                          {r.exercises.length} gerakan · {totalSets} set · diubah {formatShortDate(r.updatedAt)}
                        </AppText>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={colors.onSurfaceMuted} />
                    </View>
                    <View style={styles.chips}>
                      {[...new Set(r.exercises.map((e) => e.muscle))].map((m) => (
                        <Badge key={m} label={m} color={colors.coachContainer} bg={colors.surface2} />
                      ))}
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <PaywallSheet
        visible={paywall}
        onClose={() => setPaywall(false)}
        role="trainee"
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
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  premiumCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
});

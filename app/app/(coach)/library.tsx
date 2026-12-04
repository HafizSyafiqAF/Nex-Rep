import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Chip';
import { SectionHeader } from '@/components/Primitives';
import { useStore } from '@/store/StoreContext';
import { colors, radius, space } from '@/theme/tokens';
import { estimateTemplateMinutes } from '@/utils/format';

export default function LibraryScreen() {
  const { state } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();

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
        <View style={{ gap: 2 }}>
          <AppText variant="headlineLg" size={24}>
            Library
          </AppText>
          <AppText variant="labelSm" color={colors.onSurfaceMuted}>
            Master library & program template
          </AppText>
        </View>

        <Card style={{ gap: space.md, borderColor: colors.coachAccent + '44' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Ionicons name="layers" size={16} color={colors.coachAccent} />
            <AppText variant="semiBold" size={14} color={colors.coachAccent}>
              {state.templates.length} Template Tersimpan
            </AppText>
          </View>
          <AppText variant="bodyMd" color={colors.onSurfaceMuted}>
            Assign template ke klien langsung dari halaman detail klien.
          </AppText>
          <Button label="Buat Program Template" icon="add" variant="coach" onPress={() => router.push('/library/new')} full />
        </Card>

        <View>
          <SectionHeader title="Program Template" />
          <View style={{ gap: space.sm }}>
            {state.templates.map((t) => (
              <Pressable key={t.id} onPress={() => router.push(`/library/${t.id}`)}>
                <Card style={styles.templateCard}>
                  <View style={styles.templateIcon}>
                    <Ionicons name="albums-outline" size={20} color={colors.coachAccent} />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <AppText variant="semiBold" size={14}>
                      {t.name}
                    </AppText>
                    <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                      {t.focus} · {t.exercises.length} gerakan · ~{t.estimatedMinutes ?? estimateTemplateMinutes(t.exercises)} mnt · {t.weeks} minggu
                    </AppText>
                    <Badge label={`${t.assigned} klien`} color={colors.coachAccent} bg={colors.coachContainer} />
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.onSurfaceMuted} />
                </Card>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBase },
  templateCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  templateIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.coachContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

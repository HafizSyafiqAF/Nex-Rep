import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { AppText } from './AppText';
import { colors, radius, space } from '@/theme/tokens';

const ICONS: Record<string, { on: keyof typeof Ionicons.glyphMap; off: keyof typeof Ionicons.glyphMap }> = {
  home: { on: 'home', off: 'home-outline' },
  workout: { on: 'barbell', off: 'barbell-outline' },
  routines: { on: 'albums', off: 'albums-outline' },
  profile: { on: 'person', off: 'person-outline' },
  dashboard: { on: 'pulse', off: 'pulse-outline' },
  clients: { on: 'people', off: 'people-outline' },
  library: { on: 'library', off: 'library-outline' },
};

const LABELS: Record<string, string> = {
  home: 'Home',
  workout: 'Workout',
  routines: 'Routines',
  profile: 'Profile',
  dashboard: 'Dashboard',
  clients: 'Clients',
  library: 'Library',
};

export function RoleTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const names = state.routes.map((r) => r.name);
  const isCoach = names.includes('dashboard');
  const accent = isCoach ? colors.coachAccent : colors.primary;
  const centerRoute = isCoach ? 'clients' : 'workout';

  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom, 8), height: space.navHeight + Math.max(insets.bottom - 8, 0) },
      ]}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const icon = ICONS[route.name] ?? { on: 'ellipse', off: 'ellipse-outline' };
        const isCenter = route.name === centerRoute;
        const onPress = () => {
          if (!focused) navigateToTab(route.key);
        };

        if (isCenter) {
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={styles.centerSlot}
              accessibilityRole="button"
              accessibilityLabel={LABELS[route.name]}
            >
              <View style={[styles.centerButton, { backgroundColor: accent, shadowColor: accent }]}>
                <Ionicons name={icon.on} size={26} color={colors.onPrimary} />
              </View>
              <AppText variant="labelSm" size={10} color={focused ? accent : colors.onSurfaceMuted}>
                {LABELS[route.name]}
              </AppText>
            </Pressable>
          );
        }

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            style={styles.slot}
            accessibilityRole="button"
            accessibilityLabel={LABELS[route.name]}
          >
            <Ionicons name={focused ? icon.on : icon.off} size={22} color={focused ? accent : colors.onSurfaceMuted} />
            <AppText variant="medium" size={10} color={focused ? accent : colors.onSurfaceMuted}>
              {LABELS[route.name]}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15,17,21,0.96)',
    borderTopWidth: 1,
    borderTopColor: colors.outline,
    paddingTop: space.sm,
  },
  slot: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 48 },
  centerSlot: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  centerButton: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -22,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, radius, space } from '@/theme/tokens';

type Props = {
  label: string;
  active?: boolean;
  onPress?: () => void;
  accent?: string;
  compact?: boolean;
};

export function Chip({ label, active, onPress, accent = colors.primary, compact }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        compact && styles.compact,
        {
          backgroundColor: active ? accent : colors.surface2,
          borderColor: active ? accent : colors.outline,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <AppText
        variant="semiBold"
        size={compact ? 11 : 13}
        color={active ? colors.onPrimary : colors.onSurfaceMuted}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    minHeight: 34,
    justifyContent: 'center',
  },
  compact: { paddingHorizontal: space.sm, paddingVertical: 4, minHeight: 26 },
});

export function Badge({
  label,
  color = colors.premium,
  bg,
}: {
  label: string;
  color?: string;
  bg?: string;
}) {
  return (
    <View style={[badgeStyles.badge, { backgroundColor: bg ?? `${color}22`, borderColor: `${color}55` }]}>
      <AppText variant="semiBold" size={11} color={color}>
        {label}
      </AppText>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
});

export function StatusDot({ color, size = 8 }: { color: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
      }}
    />
  );
}

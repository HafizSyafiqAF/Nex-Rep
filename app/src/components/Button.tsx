import React from 'react';
import { Pressable, StyleSheet, View, ActivityIndicator, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { colors, radius, space } from '@/theme/tokens';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'premium' | 'coach';
type Size = 'md' | 'lg';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  loading?: boolean;
  full?: boolean;
  style?: ViewStyle;
};

const BG: Record<Variant, string> = {
  primary: colors.primary,
  coach: colors.coachAccent,
  secondary: colors.surface2,
  ghost: 'transparent',
  danger: colors.danger,
  premium: colors.premium,
};

const FG: Record<Variant, string> = {
  primary: colors.onPrimary,
  coach: colors.onCoachAccent,
  secondary: colors.onSurface,
  ghost: colors.onSurfaceMuted,
  danger: '#FFFFFF',
  premium: colors.onPrimary,
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  disabled,
  loading,
  full,
  style,
}: Props) {
  const height = size === 'lg' ? 52 : 48;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: BG[variant],
          height,
          borderWidth: variant === 'ghost' || variant === 'secondary' ? 1 : 0,
          borderColor: colors.outline,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        full && { alignSelf: 'stretch' },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={FG[variant]} />
      ) : (
        <View style={styles.content}>
          {icon ? <Ionicons name={icon} size={18} color={FG[variant]} /> : null}
          <AppText variant="semiBold" size={size === 'lg' ? 16 : 15} color={FG[variant]}>
            {label}
          </AppText>
          {iconRight ? <Ionicons name={iconRight} size={18} color={FG[variant]} /> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});

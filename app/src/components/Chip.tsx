import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { easeOut } from '@/theme/motion';
import { colors, motion, radius, space } from '@/theme/tokens';

type Props = {
  label: string;
  active?: boolean;
  onPress?: () => void;
  accent?: string;
  compact?: boolean;
};

export function Chip({ label, active = false, onPress, accent = colors.primary, compact }: Props) {
  const progress = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    const anim = Animated.timing(progress, {
      toValue: active ? 1 : 0,
      duration: motion.stateChange,
      easing: easeOut,
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [active, progress]);

  const backgroundColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.surface2, accent],
  });
  const borderColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.outline, accent],
  });

  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: active }}>
      {({ pressed }) => (
        <Animated.View
          style={[
            styles.chip,
            compact && styles.compact,
            { backgroundColor, borderColor, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <AppText
            variant="semiBold"
            size={compact ? 11 : 13}
            color={active ? colors.onPrimary : colors.onSurfaceMuted}
          >
            {label}
          </AppText>
        </Animated.View>
      )}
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

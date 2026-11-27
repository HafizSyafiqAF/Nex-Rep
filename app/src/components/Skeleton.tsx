import React, { useEffect, useRef } from 'react';
import { Animated, DimensionValue, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, space } from '@/theme/tokens';

type Props = {
  width?: DimensionValue;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
};

export function Skeleton({ width = '100%', height, borderRadius = radius.md, style }: Props) {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.75, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.35, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius, backgroundColor: colors.surface2, opacity }, style]}
    />
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <View style={{ gap: space.sm }}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.listCard}>
          <Skeleton width={40} height={40} borderRadius={radius.full} />
          <View style={{ flex: 1, gap: space.xs }}>
            <Skeleton width="62%" height={14} borderRadius={radius.sm} />
            <Skeleton width="40%" height={11} borderRadius={radius.sm} />
          </View>
          <Skeleton width={44} height={14} borderRadius={radius.sm} />
        </View>
      ))}
    </View>
  );
}

export function SkeletonScreen() {
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={{ gap: space.xs, flex: 1 }}>
          <Skeleton width="38%" height={12} borderRadius={radius.sm} />
          <Skeleton width="56%" height={24} borderRadius={radius.sm} />
        </View>
        <Skeleton width={42} height={42} borderRadius={radius.full} />
      </View>
      <View style={styles.heroCard}>
        <Skeleton width="45%" height={16} borderRadius={radius.sm} />
        <View style={styles.metrics}>
          <Skeleton width="28%" height={36} borderRadius={radius.sm} />
          <Skeleton width="28%" height={36} borderRadius={radius.sm} />
          <Skeleton width="28%" height={36} borderRadius={radius.sm} />
        </View>
        <Skeleton width="100%" height={8} borderRadius={radius.full} />
      </View>
      <SkeletonList count={3} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bgBase,
    paddingHorizontal: space.page,
    paddingTop: space.section + space.lg,
    gap: space.lg,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  heroCard: {
    backgroundColor: colors.surface1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: space.lg,
    gap: space.md,
  },
  metrics: { flexDirection: 'row', justifyContent: 'space-between' },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.surface1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: space.md,
  },
});

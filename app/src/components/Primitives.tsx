import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, radius, space } from '@/theme/tokens';

export function SectionHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.row}>
      <AppText variant="semiBold" size={16}>
        {title}
      </AppText>
      {action ? (
        <AppText variant="semiBold" size={13} color={colors.primary} onPress={onAction}>
          {action}
        </AppText>
      ) : null}
    </View>
  );
}

export function ProgressBar({
  value,
  color = colors.primary,
  height = 6,
}: {
  value: number;
  color?: string;
  height?: number;
}) {
  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]}>
      <View
        style={{
          width: `${Math.max(0, Math.min(100, value))}%`,
          height,
          borderRadius: height / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export function Avatar({
  initials,
  size = 44,
  color = colors.surface2,
  textColor = colors.onSurface,
}: {
  initials: string;
  size?: number;
  color?: string;
  textColor?: string;
}) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <AppText variant="semiBold" size={size * 0.36} color={textColor}>
        {initials}
      </AppText>
    </View>
  );
}

export function Metric({
  label,
  value,
  unit,
  color = colors.onSurface,
}: {
  label: string;
  value: string;
  unit?: string;
  color?: string;
}) {
  return (
    <View style={{ gap: 2 }}>
      <AppText variant="labelSm" color={colors.onSurfaceMuted}>
        {label}
      </AppText>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
        <AppText variant="monoBold" size={24} color={color}>
          {value}
        </AppText>
        {unit ? (
          <AppText variant="mono" size={12} color={colors.onSurfaceMuted}>
            {unit}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.md },
  track: { width: '100%', backgroundColor: colors.surface2, overflow: 'hidden', borderRadius: radius.full },
});

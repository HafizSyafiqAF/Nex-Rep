import React from 'react';
import { View, ViewProps, StyleSheet, Pressable, PressableProps } from 'react-native';
import { colors, radius, space } from '@/theme/tokens';

export function Card({ style, children, ...rest }: ViewProps) {
  return (
    <View {...rest} style={[styles.card, style]}>
      {children}
    </View>
  );
}

type PressableCardProps = PressableProps & { children: React.ReactNode; style?: any };

export function PressableCard({ style, children, ...rest }: PressableCardProps) {
  return (
    <Pressable
      {...rest}
      style={({ pressed }) => [styles.card, style, pressed && { backgroundColor: colors.surface2 }]}
    >
      {children}
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: space.lg,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});

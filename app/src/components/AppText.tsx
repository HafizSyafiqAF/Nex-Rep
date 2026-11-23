import React from 'react';
import { Text, TextProps, StyleSheet, TextStyle } from 'react-native';
import { colors, fonts, type } from '@/theme/tokens';

type FontVariant = 'regular' | 'medium' | 'semiBold' | 'bold' | 'mono' | 'monoSemiBold' | 'monoBold';
type ScaleVariant = keyof typeof type;
export type Variant = FontVariant | ScaleVariant;

const FONT_FOR: Record<FontVariant, string> = {
  regular: fonts.regular,
  medium: fonts.medium,
  semiBold: fonts.semiBold,
  bold: fonts.bold,
  mono: fonts.mono,
  monoSemiBold: fonts.monoSemiBold,
  monoBold: fonts.monoBold,
};

const SCALE_FONT: Record<ScaleVariant, FontVariant> = {
  displayLg: 'bold',
  headlineLg: 'bold',
  headlineMd: 'semiBold',
  titleMd: 'semiBold',
  bodyMd: 'regular',
  labelLg: 'semiBold',
  labelSm: 'medium',
};

const SCALE_STYLE: Record<ScaleVariant, TextStyle> = {
  displayLg: { fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  headlineLg: { fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  headlineMd: { fontSize: 20, lineHeight: 26, letterSpacing: -0.25 },
  titleMd: { fontSize: 16, lineHeight: 22 },
  bodyMd: { fontSize: 14, lineHeight: 20 },
  labelLg: { fontSize: 14, lineHeight: 18 },
  labelSm: { fontSize: 12, lineHeight: 16 },
};

type Props = TextProps & {
  variant?: Variant;
  color?: string;
  size?: number;
  center?: boolean;
  tabular?: boolean;
};

export function AppText({ variant = 'regular', color = colors.onSurface, size, center, tabular, style, ...rest }: Props) {
  const isScale = variant in type;
  const fontVariant: FontVariant = isScale ? SCALE_FONT[variant as ScaleVariant] : (variant as FontVariant);
  const base: TextStyle = {
    fontFamily: FONT_FOR[fontVariant],
    color,
    ...(isScale ? SCALE_STYLE[variant as ScaleVariant] : null),
    ...(size ? { fontSize: size } : null),
    ...(center ? { textAlign: 'center' as const } : null),
    ...(tabular || fontVariant.startsWith('mono') ? { fontVariant: ['tabular-nums'] as TextStyle['fontVariant'] } : null),
  };

  return <Text {...rest} style={[base, style]} />;
}

export const styles = StyleSheet.create({});

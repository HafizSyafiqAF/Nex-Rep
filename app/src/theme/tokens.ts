/**
 * NexRep design tokens — v2.0 Final
 * Single source of truth for colors, typography, spacing, radius & motion.
 */

export const colors = {
  bgBase: '#0F1115',
  surface1: '#181B20',
  surface2: '#22262E',
  outline: '#2D333F',
  onSurface: '#F8FAFC',
  onSurfaceMuted: '#94A3B8',
  primary: '#D4FF00',
  onPrimary: '#0F1115',
  coachAccent: '#3B82F6',
  onCoachAccent: '#0F1115',
  coachContainer: '#16243E',
  onCoachContainer: '#93C5FD',
  success: '#10B981',
  warning: '#F97316',
  danger: '#EF4444',
  premium: '#F59E0B',
} as const;

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  mono: 'JetBrainsMono_500Medium',
  monoSemiBold: 'JetBrainsMono_600SemiBold',
  monoBold: 'JetBrainsMono_700Bold',
} as const;

/** Typography scale: [fontSize, lineHeight, letterSpacing] */
export const type = {
  displayLg: { fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  headlineLg: { fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  headlineMd: { fontSize: 20, lineHeight: 26, letterSpacing: -0.25 },
  titleMd: { fontSize: 16, lineHeight: 22 },
  bodyMd: { fontSize: 14, lineHeight: 20 },
  labelLg: { fontSize: 14, lineHeight: 18 },
  labelSm: { fontSize: 12, lineHeight: 16 },
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  section: 32,
  page: 16,
  navHeight: 80,
} as const;

export const radius = {
  sm: 6,
  base: 10,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export const motion = {
  stateChange: 120,
  surfaceEnter: 240,
  modeSwitch: 300,
  easingOut: [0.2, 0, 0, 1] as const,
} as const;

/** Translucent helper for RN (no hex alpha on all platforms via string concat is fine). */
export const alpha = (hex: string, opacity: number) => {
  const value = Math.round(Math.min(1, Math.max(0, opacity)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${value}`;
};

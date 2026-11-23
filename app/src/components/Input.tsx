import React from 'react';
import { TextInput, TextInputProps, StyleSheet, View, ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { colors, fonts, radius, space } from '@/theme/tokens';

type Props = TextInputProps & {
  label?: string;
  hint?: string;
  error?: string;
  containerStyle?: ViewStyle;
  mono?: boolean;
};

export function Input({ label, hint, error, containerStyle, mono, style, ...rest }: Props) {
  return (
    <View style={[{ gap: space.sm }, containerStyle]}>
      {label ? (
        <AppText variant="labelSm" color={colors.onSurfaceMuted}>
          {label}
        </AppText>
      ) : null}
      <TextInput
        {...rest}
        placeholderTextColor={colors.onSurfaceMuted}
        style={[
          styles.input,
          mono && { fontFamily: fonts.monoSemiBold, fontSize: 16 },
          error ? { borderColor: colors.danger } : null,
          style,
        ]}
      />
      {error ? (
        <AppText variant="labelSm" color={colors.danger}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="labelSm" color={colors.onSurfaceMuted}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.base,
    color: colors.onSurface,
    paddingHorizontal: space.md,
    minHeight: 48,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
});

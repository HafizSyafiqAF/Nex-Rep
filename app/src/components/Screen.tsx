import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, space } from '@/theme/tokens';

type Props = ViewProps & {
  padded?: boolean;
  edges?: boolean;
};

export function Screen({ children, style, padded = true, edges = true, ...rest }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View
      {...rest}
      style={[
        styles.root,
        padded && { paddingHorizontal: space.page },
        edges && { paddingTop: insets.top },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgBase,
  },
});

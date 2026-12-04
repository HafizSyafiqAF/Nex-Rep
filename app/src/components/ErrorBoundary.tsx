import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, space } from '@/theme/tokens';

type Props = {
  children: React.ReactNode;
  onResetState?: () => Promise<void> | void;
};

type State = {
  error: Error | null;
};

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  private reload = () => {
    this.setState({ error: null });
  };

  private resetAndReload = async () => {
    try {
      await this.props.onResetState?.();
    } finally {
      this.setState({ error: null });
    }
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <View style={styles.root}>
        <View style={styles.card}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>ERROR</Text>
          </View>
          <Text style={styles.title}>Terjadi kendala pada aplikasi</Text>
          <Text style={styles.body}>
            Layar mengalami error tak terduga. Data latihanmu tetap aman. Coba muat ulang dulu.
          </Text>
          <View style={styles.errorBox}>
            <Text style={styles.errorText} numberOfLines={3}>
              {error.message || 'Unknown render error'}
            </Text>
          </View>
          <Pressable
            style={styles.primaryBtn}
            onPress={this.reload}
            accessibilityRole="button"
            accessibilityLabel="Muat ulang"
          >
            <Text style={styles.primaryText}>Muat ulang</Text>
          </Pressable>
          {this.props.onResetState ? (
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => void this.resetAndReload()}
              accessibilityRole="button"
              accessibilityLabel="Reset data lokal"
            >
              <Text style={styles.secondaryText}>Reset data lokal</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgBase,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
  },
  card: {
    width: '100%',
    backgroundColor: colors.surface1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: space.xl,
    gap: space.md,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.danger + '22',
    borderColor: colors.danger + '66',
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: space.sm,
    paddingVertical: 3,
  },
  badgeText: {
    color: colors.danger,
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: colors.onSurface,
    fontSize: 20,
    fontWeight: '700',
  },
  body: {
    color: colors.onSurfaceMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  errorBox: {
    backgroundColor: colors.surface2,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: space.md,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    fontFamily: fonts.mono,
  },
  primaryBtn: {
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: space.xs,
  },
  primaryText: {
    color: colors.onPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    color: colors.onSurface,
    fontSize: 14,
    fontWeight: '600',
  },
});

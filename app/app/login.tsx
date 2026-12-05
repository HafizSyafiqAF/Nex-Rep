import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { useStore } from '@/store/StoreContext';
import { colors, radius, space } from '@/theme/tokens';

export default function LoginScreen() {
  const { login } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const submit = (role: 'trainee' | 'coach') => {
    if (busy) return;
    setError('');
    setBusy(true);
    timerRef.current = setTimeout(() => {
      login(role);
      setBusy(false);
      router.replace(role === 'coach' ? '/dashboard' : '/home');
    }, 220);
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + space.section, paddingBottom: insets.bottom + space.xl, paddingHorizontal: space.page }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandRow}>
          <View style={styles.logo}>
            <AppText variant="monoBold" size={20} color={colors.onPrimary}>
              N
            </AppText>
          </View>
          <AppText variant="headlineLg" size={22}>
            NexRep
          </AppText>
        </View>

        <View style={{ marginTop: space.section, gap: space.sm }}>
          <AppText variant="displayLg">Train hard.{'\n'}Track harder.</AppText>
          <AppText variant="bodyMd" color={colors.onSurfaceMuted}>
            Catat latihan akurat, progres otomatis, dan kelola klien dari satu tempat.
          </AppText>
        </View>

        <View style={{ marginTop: space.section, gap: space.md }}>
          <Input
            label="Email"
            placeholder="nama@email.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <Input
            label="Password"
            placeholder="••••••••"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            error={error || undefined}
          />
        </View>

        <View style={{ marginTop: space.lg, gap: space.md }}>
          <Button label="Masuk sebagai Trainee" onPress={() => submit('trainee')} loading={busy} size="lg" full />
          <Button
            label="Masuk sebagai Coach"
            onPress={() => submit('coach')}
            disabled={busy}
            variant="secondary"
            size="lg"
            full
            icon="people-outline"
          />
        </View>

        <View style={styles.dividerRow}>
          <View style={styles.line} />
          <AppText variant="labelSm" color={colors.onSurfaceMuted}>
            DEMO ACCOUNT
          </AppText>
          <View style={styles.line} />
        </View>

        <View style={styles.demoBox}>
          <View style={{ gap: 2 }}>
            <AppText variant="labelLg">trainee@nexrep.app</AppText>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              Basic tier · 3 routine
            </AppText>
          </View>
          <View style={styles.divider} />
          <View style={{ gap: 2 }}>
            <AppText variant="labelLg">coach@nexrep.app</AppText>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              Basic tier · 3 klien aktif
            </AppText>
          </View>
          <AppText variant="labelSm" color={colors.onSurfaceMuted} style={{ marginTop: space.sm }}>
            Password apa saja — mode demo offline-first.
          </AppText>
        </View>

        <View style={styles.footNote}>
          <Ionicons name="cloud-offline-outline" size={14} color={colors.onSurfaceMuted} />
          <AppText variant="labelSm" color={colors.onSurfaceMuted}>
            Data tersimpan lokal di perangkat
          </AppText>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBase },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  logo: {
    width: 36,
    height: 36,
    borderRadius: radius.base,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginVertical: space.xl },
  line: { flex: 1, height: 1, backgroundColor: colors.outline },
  demoBox: {
    backgroundColor: colors.surface1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: space.lg,
  },
  divider: { height: 1, backgroundColor: colors.outline, marginVertical: space.md },
  footNote: { flexDirection: 'row', alignItems: 'center', gap: space.sm, justifyContent: 'center', marginTop: space.xl },
});

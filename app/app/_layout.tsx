import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  JetBrainsMono_500Medium,
  JetBrainsMono_600SemiBold,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SkeletonScreen } from '@/components/Skeleton';
import { localRepo } from '@/services/repository';
import { StoreProvider, useStore } from '@/store/StoreContext';
import { DialogHost } from '@/utils/dialog';
import { colors, motion } from '@/theme/tokens';

void SplashScreen.preventAutoHideAsync().catch(() => {});

function RootNavigator() {
  const { state } = useStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (state.hydrated) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [state.hydrated]);

  useEffect(() => {
    if (!state.hydrated) return;
    const inAuth = segments[0] === 'login';
    const inCoach = segments[0] === '(coach)';
    const inTrainee = segments[0] === '(trainee)';

    if (!state.account) {
      if (!inAuth) router.replace('/login');
      return;
    }

    const isCoachView = state.account.role === 'coach' && !state.viewAsTrainee;

    if (inAuth) {
      router.replace(isCoachView ? '/dashboard' : '/home');
      return;
    }
    if (isCoachView && inTrainee) {
      router.replace('/dashboard');
      return;
    }
    if (!isCoachView && inCoach) {
      router.replace('/home');
    }
  }, [state.account, state.viewAsTrainee, state.hydrated, segments, router]);

  if (!state.hydrated) {
    return <SkeletonScreen />;
  }

  // Setelah logout, route masih di screen lama satu commit sebelum useEffect
  // redirect ke /login. Kalau Stack tetap dirender, screen lama (home/profile)
  // sempat baca `account.name` saat account null -> crash
  // "null is not an object (evaluating 'account.name')".
  if (!state.account && segments[0] !== 'login') {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgBase, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bgBase },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="login" options={{ animation: 'fade', animationDuration: motion.modeSwitch }} />
      <Stack.Screen name="(trainee)" options={{ animation: 'fade', animationDuration: motion.modeSwitch }} />
      <Stack.Screen name="(coach)" options={{ animation: 'fade', animationDuration: motion.modeSwitch }} />
      <Stack.Screen name="session" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="routine/[id]" />
      <Stack.Screen name="client/[id]" />
      <Stack.Screen name="library/[id]" />
    </Stack>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    JetBrainsMono_500Medium,
    JetBrainsMono_600SemiBold,
    JetBrainsMono_700Bold,
  });

  if (!loaded && !error) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgBase, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <ErrorBoundary onResetState={() => localRepo.clearState()}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <StoreProvider>
          <RootNavigator />
          <DialogHost />
        </StoreProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

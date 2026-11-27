import React from 'react';
import { Redirect } from 'expo-router';
import { SkeletonScreen } from '@/components/Skeleton';
import { useStore } from '@/store/StoreContext';

export default function Index() {
  const { state } = useStore();
  if (!state.hydrated) return <SkeletonScreen />;
  if (!state.account) return <Redirect href="/login" />;
  const coach = state.account.role === 'coach' && !state.viewAsTrainee;
  return <Redirect href={coach ? '/dashboard' : '/home'} />;
}

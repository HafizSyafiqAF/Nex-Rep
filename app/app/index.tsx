import React from 'react';
import { Redirect } from 'expo-router';
import { useStore } from '@/store/StoreContext';

export default function Index() {
  const { state } = useStore();
  if (!state.hydrated) return null;
  if (!state.account) return <Redirect href="/login" />;
  const coach = state.account.role === 'coach' && !state.viewAsTrainee;
  return <Redirect href={coach ? '/dashboard' : '/home'} />;
}

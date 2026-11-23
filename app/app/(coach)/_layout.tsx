import React from 'react';
import { Tabs } from 'expo-router/js-tabs';
import { RoleTabBar } from '@/components/RoleTabBar';

export default function CoachLayout() {
  return (
    <Tabs
      tabBar={(props) => <RoleTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: '#0F1115' } }}
    >
      <Tabs.Screen name="dashboard" />
      <Tabs.Screen name="clients" />
      <Tabs.Screen name="library" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

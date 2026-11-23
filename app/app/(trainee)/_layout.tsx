import React from 'react';
import { Tabs } from 'expo-router/js-tabs';
import { RoleTabBar } from '@/components/RoleTabBar';

export default function TraineeLayout() {
  return (
    <Tabs
      tabBar={(props) => <RoleTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: '#0F1115' } }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="workout" />
      <Tabs.Screen name="routines" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

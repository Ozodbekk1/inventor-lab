import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useProgressStore } from '../src/store/useProgressStore';
import { THEME } from '../src/ui/theme';

export default function RootLayout() {
  const hydrate = useProgressStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: THEME.bg },
        }}
      />
    </SafeAreaProvider>
  );
}

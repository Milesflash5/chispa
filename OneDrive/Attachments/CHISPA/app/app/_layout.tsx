import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { initializeSchema } from '@/services/database';
import { theme } from '@/utils/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SQLiteProvider databaseName="chispa.db" onInit={initializeSchema}>
        <StatusBar style="dark" backgroundColor={theme.colors.background} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.colors.background },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
          <Stack.Screen name="placement" options={{ animation: 'fade' }} />
          <Stack.Screen name="placement-result" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen
            name="lesson/[id]"
            options={{ animation: 'slide_from_right', gestureEnabled: false }}
          />
          <Stack.Screen name="lesson/complete" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="level-test" options={{ animation: 'slide_from_right', gestureEnabled: false }} />
          <Stack.Screen name="level-test-result" options={{ animation: 'slide_from_bottom' }} />
        </Stack>
      </SQLiteProvider>
    </GestureHandlerRootView>
  );
}

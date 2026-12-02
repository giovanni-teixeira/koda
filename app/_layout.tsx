import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { useAppStore } from '../src/store/useAppStore';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { runStorageMigration } from '../src/services/migration';
import { preloadSounds } from '../src/utils/soundEffects';
import { useTheme } from '../src/theme/useTheme';
import '../global.css';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Geomanist-Regular': require('../assets/fonts/Geomanist-Regular.ttf'),
    'Geomanist-Medium': require('../assets/fonts/Geomanist-Medium.ttf'),
    'Nunito-Regular': require('../assets/fonts/Nunito-Regular.ttf'),
    'Nunito-Medium': require('../assets/fonts/Nunito-Medium.ttf'),
    'Nunito-Bold': require('../assets/fonts/Nunito-Bold.ttf'),
    'Nunito-ExtraBold': require('../assets/fonts/Nunito-ExtraBold.ttf'),
    'Nunito-Black': require('../assets/fonts/Nunito-Black.ttf'),
  });

  const { isLoggedIn } = useAppStore();
  const { isDark, colors } = useTheme();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    preloadSounds();
    runStorageMigration().catch((err) => console.warn('[RootLayout] Falha na migração:', err));
  }, []);

  useEffect(() => {
    if (!fontsLoaded) return;
    const segmentList = segments as string[];
    const inAuthGroup = segmentList[0] === '(auth)';
    const isIndex = !segmentList[0] || segmentList[0] === 'index';

    if (isIndex) {
      // Permite que o Splash Screen (app/index.tsx) renderize e faça sua animação de pulso
      return;
    }

    if (!isLoggedIn && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isLoggedIn && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isLoggedIn, segments, fontsLoaded]);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#58CC02" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ErrorBoundary onReset={() => router.replace('/(tabs)')}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="(auth)/login" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="lesson/[id]"
            options={{
              headerShown: false,
              presentation: 'fullScreenModal',
            }}
          />
        </Stack>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

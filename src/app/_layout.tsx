import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, StyleSheet, Platform } from 'react-native';
import { PlayerControls } from '@/components/PlayerControls';

// Audio player only on native
let useAudioPlayer: () => void = () => {};
if (Platform.OS !== 'web') {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  useAudioPlayer = require('@/hooks/useAudioPlayer').useAudioPlayer;
}

export default function RootLayout() {
  useAudioPlayer();
  return (
    <SafeAreaProvider>
      <PaperProvider theme={{ colors: { primary: '#1DB954' } }}>
        <Stack screenOptions={{ headerShown: false, contentStyle: styles.screenContent }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="player" options={{ presentation: 'modal' }} />
        </Stack>
        <PlayerControls />
      </PaperProvider>
    </SafeAreaProvider>
  );
}
const styles = StyleSheet.create({ screenContent: { flex: 1, backgroundColor: '#fafafa' } });

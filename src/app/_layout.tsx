import React from 'react';
import { Stack } from 'expo-router';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, StyleSheet } from 'react-native';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { PlayerControls } from '@/components/PlayerControls';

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

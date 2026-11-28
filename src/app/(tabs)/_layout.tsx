import React from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { usePlayerStore } from '@/store/playerStore';

export default function TabLayout() {
  const { currentTrack } = usePlayerStore();
  const playerHeight = currentTrack ? 90 : 0;
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { ...styles.tabBar, paddingBottom: playerHeight + 8 }, tabBarActiveTintColor: '#1DB954', tabBarInactiveTintColor: '#999', tabBarLabelStyle: styles.tabLabel }}>
      <Tabs.Screen name="library" options={{ title: 'Biblioteca', tabBarIcon: ({ focused }) => <View style={styles.tabIcon}><Icon name={focused ? 'music' : 'music-outline'} size={24} color={focused ? '#1DB954' : '#999'} /></View> }} />
      <Tabs.Screen name="playlists" options={{ title: 'Playlists', tabBarIcon: ({ focused }) => <View style={styles.tabIcon}><Icon name={focused ? 'playlist-music' : 'playlist-music-outline'} size={24} color={focused ? '#1DB954' : '#999'} /></View> }} />
      <Tabs.Screen name="search" options={{ title: 'Buscar', tabBarIcon: ({ focused }) => <View style={styles.tabIcon}><Icon name={focused ? 'magnify' : 'magnify-outline'} size={24} color={focused ? '#1DB954' : '#999'} /></View> }} />
      <Tabs.Screen name="import" options={{ title: 'Importar', tabBarIcon: ({ focused }) => <View style={styles.tabIcon}><Icon name={focused ? 'download' : 'download-outline'} size={24} color={focused ? '#1DB954' : '#999'} /></View> }} />
      <Tabs.Screen name="settings" options={{ title: 'Ajustes', tabBarIcon: ({ focused }) => <View style={styles.tabIcon}><Icon name={focused ? 'cog' : 'cog-outline'} size={24} color={focused ? '#1DB954' : '#999'} /></View> }} />
    </Tabs>
  );
}
const Icon: React.FC<{ name: string; size: number; color: string }> = ({ name, size, color }) => <View style={{ width: size, height: size }} />;
const styles = StyleSheet.create({ tabBar: { backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee', height: 60 }, tabIcon: { alignItems: 'center', justifyContent: 'center' }, tabLabel: { fontSize: 11, fontWeight: '500', marginTop: 2 } });

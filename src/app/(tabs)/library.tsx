import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, RefreshControl } from 'react-native';
import { Searchbar, ActivityIndicator } from 'react-native-paper';
import { useMediaLibrary } from '@/hooks/useMediaLibrary';
import { TrackList } from '@/components/TrackList';
import { usePlayerStore } from '@/store/playerStore';

export default function LibraryScreen() {
  const { tracks, loading, fetchTracks, permission, requestPermission } = useMediaLibrary();
  const { currentTrack, currentIndex, playTrack, isPlaying } = usePlayerStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = tracks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()) || t.artist.toLowerCase().includes(searchQuery.toLowerCase()) || t.album?.toLowerCase().includes(searchQuery.toLowerCase()));
  const handleRefresh = useCallback(async () => { setRefreshing(true); await fetchTracks(); setRefreshing(false); }, [fetchTracks]);
  const handlePress = (t: typeof filtered[0], i: number) => playTrack(t, filtered);

  if (!permission?.granted) return (
    <SafeAreaView style={styles.container}><View style={styles.permContainer}><Text style={styles.permTitle}>Acesso às músicas</Text><Text style={styles.permText}>Precisamos de permissão para acessar sua biblioteca.</Text><Text style={styles.permButton} onPress={requestPermission}>Conceder</Text></View></SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}><Text style={styles.headerTitle}>Biblioteca</Text><Text style={styles.headerSubtitle}>{tracks.length} {tracks.length === 1 ? 'música' : 'músicas'}</Text></View>
      <Searchbar placeholder="Buscar..." value={searchQuery} onChangeText={setSearchQuery} style={styles.searchbar} clearIcon="close-circle" />
      <TrackList tracks={filtered} onPress={handlePress} currentTrackId={currentTrack?.id} playingTrackId={currentTrack?.id} isPlaying={isPlaying && currentIndex === filtered.findIndex(t => t.id === currentTrack?.id)} />
      {loading && !filtered.length && <View style={styles.loading}><ActivityIndicator size="large" color="#1DB954" /><Text style={styles.loadingText}>Carregando...</Text></View>}
      <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' }, header: { padding: 20, paddingBottom: 8 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: '#111' }, headerSubtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  searchbar: { paddingHorizontal: 16, marginBottom: 8 }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  loadingText: { marginTop: 12, fontSize: 16, color: '#666' }, permContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  permTitle: { fontSize: 22, fontWeight: '600', color: '#111', marginBottom: 12 }, permText: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 24, lineHeight: 24 },
  permButton: { backgroundColor: '#1DB954', paddingVertical: 14, paddingHorizontal: 32, borderRadius: 28, color: '#fff', fontSize: 16, fontWeight: '600' },
});

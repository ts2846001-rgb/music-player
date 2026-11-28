import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Keyboard, Image } from 'react-native';
import { Searchbar, List, ActivityIndicator } from 'react-native-paper';
import { useMediaLibrary } from '@/hooks/useMediaLibrary';
import { usePlayerStore } from '@/store/playerStore';

export default function SearchScreen() {
  const { tracks, loading } = useMediaLibrary();
  const { playTrack } = usePlayerStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<typeof tracks>([]);
  const [searching, setSearching] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);

  const search = useCallback((q: string) => {
    setQuery(q);
    if (!q.trim()) { setResults([]); setSearching(false); return; }
    setSearching(true);
    setResults(tracks.filter(t => t.title.toLowerCase().includes(q.toLowerCase()) || t.artist.toLowerCase().includes(q.toLowerCase()) || t.album?.toLowerCase().includes(q.toLowerCase())));
    setSearching(false);
  }, [tracks]);

  const submit = (q: string) => { search(q); if (q.trim()) setRecent(p => [q, ...p.filter(s => s.toLowerCase() !== q.toLowerCase())].slice(0, 5)); Keyboard.dismiss(); };
  const press = (t: any, i: number) => playTrack(t, results);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}><Text style={styles.headerTitle}>Buscar</Text></View>
      <Searchbar placeholder="Buscar músicas, artistas, álbuns..." value={query} onChangeText={search} onSubmit={submit} style={styles.searchbar} clearIcon="close-circle" autoFocus />
      {query.trim() && (
        <View style={styles.results}>
          {searching ? <View style={styles.loading}><ActivityIndicator size="large" color="#1DB954" /></View> :
          results.length === 0 ? <View style={styles.empty}><Text style={styles.emptyText}>Nenhum resultado para "{query}"</Text></View> :
          <List.Section><List.Subheader style={styles.sectionHeader}>Músicas ({results.length})</List.Subheader>{results.map((t, i) => <List.Item key={t.id} title={t.title} description={`${t.artist}${t.album ? ` • ${t.album}` : ''}`} left={() => t.artwork ? <Image source={{ uri: t.artwork }} style={styles.art} /> : <View style={[styles.art, styles.artPh]}><Text>♪</Text></View>} onPress={() => press(t, i)} />)}</List.Section>
        </View>
      )}
      {!query.trim() && recent.length > 0 && <List.Section style={styles.recent}><View style={styles.recentHeader}><List.Subheader style={styles.sectionHeader}>Recentes</List.Subheader><Text style={styles.clear} onPress={() => setRecent([])}>Limpar</Text></View>{recent.map((s, i) => <List.Item key={s} title={s} left={() => <List.Icon icon="history" color="#999" />} onPress={() => submit(s)} />)}</List.Section>}
      {!query.trim() && recent.length === 0 && <View style={styles.emptyState}><Text style={styles.emptyStateText}>Busque por músicas, artistas ou álbuns</Text></View>}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' }, header: { padding: 20, paddingBottom: 8 }, headerTitle: { fontSize: 28, fontWeight: '700', color: '#111' },
  searchbar: { paddingHorizontal: 16, marginBottom: 8 }, results: { flex: 1 }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }, emptyText: { fontSize: 16, color: '#666', textAlign: 'center' },
  recent: { marginTop: 16 }, recentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 8 },
  sectionHeader: { fontSize: 14, fontWeight: '600', color: '#666' }, clear: { fontSize: 14, color: '#1DB954', fontWeight: '500' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }, emptyStateText: { fontSize: 16, color: '#999', textAlign: 'center', lineHeight: 24 },
  art: { width: 48, height: 48, borderRadius: 4 }, artPh: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#eee' },
});

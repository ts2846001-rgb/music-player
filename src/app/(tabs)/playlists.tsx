import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, Image } from 'react-native';
import { TextInput, Button, ActivityIndicator, List } from 'react-native-paper';
import { database } from '@/lib/database';
import { PlaylistModel } from '@/lib/models/Playlist';
import { usePlayerStore } from '@/store/playerStore';
import { useMediaLibrary } from '@/hooks/useMediaLibrary';

export default function PlaylistsScreen() {
  const [playlists, setPlaylists] = useState<Array<{id: string; name: string; trackIds: string[]; createdAt: number}>>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const { tracks: allTracks } = useMediaLibrary();
  const { playTrack } = usePlayerStore();

  const load = async () => {
    try {
      const db = await database.get<PlaylistModel>('playlists').query().fetch();
      setPlaylists(db.map(p => ({ id: p.id, name: p.name, trackIds: p.trackIdsArray, createdAt: p.createdAt })));
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!name.trim()) return;
    await database.write(async () => {
      await database.get<PlaylistModel>('playlists').create(p => { p.name = name.trim(); p.trackIds = '[]'; p.createdAt = Date.now(); p.updatedAt = Date.now(); });
    });
    setName(''); setShowModal(false); load();
  };
  const del = async (id: string) => {
    Alert.alert('Excluir', 'Tem certeza?', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Excluir', style: 'destructive', onPress: async () => { await database.write(async () => { const p = await database.get<PlaylistModel>('playlists').find(id); await p.destroyPermanently(); }); load(); } }]);
  };
  const getTracks = (ids: string[]) => allTracks.filter(t => ids.includes(t.id));
  const press = (t: any, i: number, ids: string[]) => playTrack(t, getTracks(ids));

  if (loading) return <SafeAreaView style={styles.container}><View style={styles.loading}><ActivityIndicator size="large" color="#1DB954" /></View></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}><Text style={styles.headerTitle}>Playlists</Text><Button mode="text" icon="plus" onPress={() => setShowModal(true)} style={styles.addBtn}>Nova</Button></View>
      {playlists.length === 0 ? (
        <View style={styles.empty}><Text style={styles.emptyTitle}>Nenhuma playlist</Text><Text style={styles.emptyText}>Crie sua primeira playlist</Text><Button mode="contained" icon="plus" onPress={() => setShowModal(true)} style={styles.createBtn}>Criar</Button></View>
      ) : (
        <View style={styles.list}>{playlists.map(p => {
          const ts = getTracks(p.trackIds);
          return (
            <View key={p.id} style={styles.item}>
              <TouchableOpacity style={styles.content}>
                <View style={styles.artwork}>
                  {ts[0]?.artwork ? <Image source={{ uri: ts[0].artwork }} style={styles.artImg} /> : <Text style={styles.artPh}>♪</Text>}
                </View>
                <View style={styles.info}><Text style={styles.plName}>{p.name}</Text><Text style={styles.plCount}>{p.trackIds.length} {p.trackIds.length === 1 ? 'música' : 'músicas'}</Text></View>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => del(p.id)} style={styles.delBtn}><Text style={styles.delText}>Excluir</Text></TouchableOpacity>
            </View>
          );
        })}</View>
      )}
      {showModal && (
        <View style={styles.modalOverlay} onTouchStart={() => setShowModal(false)}>
          <View style={styles.modal} onTouchStart={e => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Nova Playlist</Text>
            <TextInput label="Nome" value={name} onChangeText={setName} autoFocus style={styles.modalInput} />
            <View style={styles.modalActions}><Button mode="text" onPress={() => setShowModal(false)}>Cancelar</Button><Button mode="contained" onPress={create}>Criar</Button></View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' }, header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: '#111' }, addBtn: { marginRight: 8 }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }, emptyTitle: { fontSize: 22, fontWeight: '600', color: '#111', marginBottom: 8 },
  emptyText: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 24, lineHeight: 24 }, createBtn: { minWidth: 200 }, list: { padding: 16, paddingBottom: 100 },
  item: { backgroundColor: '#fff', borderRadius: 12, marginBottom: 12, overflow: 'hidden' }, content: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  artwork: { width: 56, height: 56, borderRadius: 8, overflow: 'hidden', backgroundColor: '#eee', alignItems: 'center', justifyContent: 'center' },
  artImg: { width: '100%', height: '100%' }, artPh: { fontSize: 24, color: '#999' }, info: { flex: 1, marginLeft: 12, minWidth: 0 },
  plName: { fontSize: 16, fontWeight: '600', color: '#111' }, plCount: { fontSize: 14, color: '#666', marginTop: 2 },
  delBtn: { padding: 16, borderLeftWidth: 1, borderLeftColor: '#eee' }, delText: { color: '#ff4444', fontWeight: '500' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }, modal: { backgroundColor: '#fff', borderRadius: 16, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: '600', marginBottom: 16 }, modalInput: { marginBottom: 24 }, modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
});

import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Alert, Platform } from 'react-native';
import { List, Switch, Button } from 'react-native-paper';
import { usePlayerStore } from '@/store/playerStore';
import { database } from '@/lib/database';
import { TrackModel } from '@/lib/models/Track';
import { PlaylistModel } from '@/lib/models/Playlist';

let MediaLibrary: any = null;
if (Platform.OS !== 'web') {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  MediaLibrary = require('expo-media-library');
}

export default function SettingsScreen() {
  const { volume, repeatMode, shuffle, setVolume, setRepeatMode, clearQueue } = usePlayerStore();

  const clearAll = async () => {
    Alert.alert('Limpar tudo', 'Remove playlists e banco local. Músicas do dispositivo ficam.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Limpar', style: 'destructive', onPress: async () => { try { await database.write(async () => { const t = await database.get<TrackModel>('tracks').query().fetch(); const p = await database.get<PlaylistModel>('playlists').query().fetch(); await database.batch(...t.map((x: any) => x.prepareDestroyPermanently()), ...p.map((x: any) => x.prepareDestroyPermanently())); }); Alert.alert('Sucesso', 'Dados limpos'); } catch { Alert.alert('Erro', 'Falha ao limpar'); } } }
    ]);
  };
  const checkPerm = async () => { if (Platform.OS === 'web') { Alert.alert('Web', 'Permissão sempre concedida na web'); return; } const p = await MediaLibrary.getPermissionsAsync(); Alert.alert('Permissão', p.granted ? 'Concedida ✓' : 'Negada'); };
  const reqPerm = async () => { if (Platform.OS === 'web') { Alert.alert('Web', 'Permissão sempre concedida na web'); return; } const { status } = await MediaLibrary.requestPermissionsAsync(); Alert.alert('Permissão', status === 'granted' ? 'Concedida ✓' : 'Negada'); };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}><Text style={styles.headerTitle}>Ajustes</Text></View>
      <List.Section><List.Subheader style={styles.sectionHeader}>Player</List.Subheader>
        <List.Item title="Volume" description={`${Math.round(volume * 100)}%`}><View style={styles.volRow}><Text style={styles.volLabel}>Baixo</Text><Switch value={volume > 0} onValueChange={v => setVolume(v ? 1 : 0)} color="#1DB954" /><Text style={styles.volLabel}>Alto</Text></View></List.Item>
        <List.Item title="Repetição" description={repeatMode === 'off' ? 'Desligado' : repeatMode === 'one' ? 'Uma' : 'Todas'}><View style={styles.modeRow}><Button mode="outlined" onPress={() => setRepeatMode('off')} style={styles.modeBtn}>Off</Button><Button mode="outlined" onPress={() => setRepeatMode('one')} style={styles.modeBtn}>Uma</Button><Button mode="outlined" onPress={() => setRepeatMode('all')} style={styles.modeBtn}>Todas</Button></View></List.Item>
        <List.Item title="Aleatório" description={shuffle ? 'On' : 'Off'}><Switch value={shuffle} onValueChange={() => usePlayerStore.getState().toggleShuffle()} color="#1DB954" /></List.Item>
      </List.Section>
      <List.Section><List.Subheader style={styles.sectionHeader}>Biblioteca</List.Subheader>
        <List.Item title="Permissão de mídia" description={Platform.OS === 'web' ? 'Sempre concedida (web)' : 'Ler músicas do dispositivo'}><Button mode="outlined" onPress={checkPerm} style={styles.actBtn}>Verificar</Button><Button mode="contained" onPress={reqPerm} style={styles.actBtn}>Solicitar</Button></List.Item>
        <List.Item title="Atualizar biblioteca" description="Buscar novas músicas"><Button mode="outlined" onPress={} style={styles.actBtn}>Atualizar</Button></List.Item>
      </List.Section>
      <List.Section><List.Subheader style={styles.sectionHeader}>Dados</List.Subheader>
        <List.Item title="Limpar fila" description="Remove músicas da fila"><Button mode="outlined" onPress={clearQueue} style={styles.actBtn} color="#ff4444">Limpar</Button></List.Item>
        <List.Item title="Limpar todos os dados" description="Remove playlists e banco"><Button mode="outlined" onPress={clearAll} style={styles.actBtn} color="#ff4444">Limpar tudo</Button></List.Item>
      </List.Section>
      <List.Section><List.Subheader style={styles.sectionHeader}>Sobre</List.Subheader><List.Item title="Versão" description="1.0.0" /><List.Item title="Expo SDK" description="58" /><List.Item title="React Native" description="0.88" /><List.Item title="Plataforma" description={Platform.OS} /></List.Section>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#fafafa' }, header: { padding: 20, paddingBottom: 8 }, headerTitle: { fontSize: 28, fontWeight: '700', color: '#111' }, sectionHeader: { fontSize: 14, fontWeight: '600', color: '#666', marginLeft: 16, marginBottom: 8, marginTop: 16 }, volRow: { flexDirection: 'row', alignItems: 'center', gap: 12 }, volLabel: { fontSize: 14, color: '#666' }, modeRow: { flexDirection: 'row', gap: 8, marginTop: 8 }, modeBtn: { marginTop: 8 }, actBtn: { marginRight: 8, marginTop: 8 } });

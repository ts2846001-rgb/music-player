import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, FlatList } from 'react-native';
import { List, IconButton } from 'react-native-paper';
import type { MusicTrack } from '@/types/music';
import { formatDuration } from '@/utils/format';

interface Props {
  tracks: MusicTrack[];
  onPress: (t: MusicTrack, i: number) => void;
  onLongPress?: (t: MusicTrack) => void;
  currentTrackId?: string; playingTrackId?: string; isPlaying?: boolean; showArtwork?: boolean;
}

export const TrackList: React.FC<Props> = ({ tracks, onPress, onLongPress, currentTrackId, playingTrackId, isPlaying, showArtwork = true }) => {
  const renderItem = ({ item, index }: { item: MusicTrack; index: number }) => {
    const isCurrent = item.id === currentTrackId;
    const isPlayingNow = isCurrent && isPlaying;
    return (
      <TouchableOpacity onPress={() => onPress(item, index)} onLongPress={() => onLongPress?.(item)} style={[styles.item, isCurrent && styles.currentItem]}>
        {showArtwork && item.artwork && <Image source={{ uri: item.artwork }} style={styles.artwork} resizeMode="cover" />}
        <View style={styles.info} flex={1}>
          <Text style={[styles.title, isCurrent && styles.currentTitle]} numberOfLines={1}>{item.title}</Text>
          <Text style={[styles.artist, isCurrent && styles.currentArtist]} numberOfLines={1}>{item.artist}{item.album && ` • ${item.album}`}</Text>
        </View>
        <View style={styles.right}>
          {isPlayingNow ? <IconButton icon="pause-circle" size={24} color="#1DB954" /> : isCurrent ? <IconButton icon="play-circle" size={24} color="#1DB954" /> : <Text style={styles.duration}>{formatDuration(item.duration)}</Text>}
        </View>
      </TouchableOpacity>
    );
  };
  if (!tracks.length) return <View style={styles.empty}><Text style={styles.emptyText}>Nenhuma música</Text></View>;
  return <FlatList data={tracks} renderItem={renderItem} keyExtractor={i => i.id} contentContainerStyle={styles.list} />;
};

const styles = StyleSheet.create({
  list: { paddingVertical: 8 }, item: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  currentItem: { backgroundColor: '#f0f8ff' }, artwork: { width: 48, height: 48, borderRadius: 4, marginRight: 12 },
  info: { flex: 1, minWidth: 0 }, title: { fontSize: 16, fontWeight: '500', color: '#111' }, currentTitle: { color: '#1DB954' },
  artist: { fontSize: 14, color: '#666', marginTop: 2 }, currentArtist: { color: '#1DB954' },
  right: { alignItems: 'flex-end', paddingLeft: 12 }, duration: { fontSize: 14, color: '#999' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }, emptyText: { fontSize: 16, color: '#999' },
});

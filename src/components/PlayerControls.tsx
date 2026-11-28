import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Slider } from '@react-native-community/slider';
import { IconButton } from 'react-native-paper';
import { usePlayerStore } from '@/store/playerStore';
import { formatDuration } from '@/utils/format';

export const PlayerControls: React.FC = () => {
  const { currentTrack, isPlaying, position, duration, volume, repeatMode, shuffle, togglePlay, next, previous, seek, setVolume, toggleShuffle, cycleRepeatMode } = usePlayerStore();
  if (!currentTrack) return null;

  return (
    <View style={styles.container}>
      <View style={styles.trackInfo}>
        {currentTrack.artwork && <Image source={{ uri: currentTrack.artwork }} style={styles.artwork} resizeMode="cover" />}
        <View style={styles.trackDetails} flex={1}><Text style={styles.title} numberOfLines={1}>{currentTrack.title}</Text><Text style={styles.artist} numberOfLines={1}>{currentTrack.artist}</Text></View>
      </View>
      <View style={styles.progressContainer}>
        <Text style={styles.time}>{formatDuration(position)}</Text>
        <Slider style={styles.slider} minimumValue={0} maximumValue={duration || 1} value={position} onValueChange={seek} onSlidingComplete={seek} minimumTrackTintColor="#1DB954" maximumTrackTintColor="#e0e0e0" thumbTintColor="#1DB954" />
        <Text style={styles.time}>{formatDuration(duration)}</Text>
      </View>
      <View style={styles.controls}>
        <View style={styles.leftControls}>
          <IconButton icon={shuffle ? 'shuffle-variant' : 'shuffle'} size={24} color={shuffle ? '#1DB954' : '#666'} onPress={toggleShuffle} />
          <IconButton icon={repeatMode === 'one' ? 'repeat-once' : repeatMode === 'all' ? 'repeat' : 'repeat-off'} size={24} color={repeatMode !== 'off' ? '#1DB954' : '#666'} onPress={cycleRepeatMode} />
        </View>
        <View style={styles.centerControls}>
          <IconButton icon="skip-previous" size={36} color="#111" onPress={previous} />
          <TouchableOpacity style={[styles.playButton, isPlaying && styles.playButtonPlaying]} onPress={togglePlay}>
            <IconButton icon={isPlaying ? 'pause' : 'play'} size={32} color="#fff" style={{ backgroundColor: '#1DB954', borderRadius: 28 }} />
          </TouchableOpacity>
          <IconButton icon="skip-next" size={36} color="#111" onPress={next} />
        </View>
        <View style={styles.rightControls}>
          <IconButton icon="volume-high" size={24} color="#666" />
          <Slider style={styles.volumeSlider} minimumValue={0} maximumValue={1} value={volume} onValueChange={setVolume} minimumTrackTintColor="#1DB954" maximumTrackTintColor="#e0e0e0" thumbTintColor="#1DB954" />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee', padding: 16, paddingBottom: 24 },
  trackInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  artwork: { width: 56, height: 56, borderRadius: 4, marginRight: 12 },
  trackDetails: { flex: 1, minWidth: 0 }, title: { fontSize: 16, fontWeight: '600', color: '#111' }, artist: { fontSize: 14, color: '#666', marginTop: 2 },
  progressContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, paddingHorizontal: 4 },
  time: { fontSize: 12, color: '#666', width: 40, textAlign: 'center' }, slider: { flex: 1, height: 4 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  leftControls: { flexDirection: 'row', gap: 8 }, centerControls: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  rightControls: { flexDirection: 'row', alignItems: 'center', gap: 8, width: 120 },
  playButton: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#1DB954', alignItems: 'center', justifyContent: 'center' },
  playButtonPlaying: { backgroundColor: '#1ed760' }, volumeSlider: { width: 80, height: 4 },
});

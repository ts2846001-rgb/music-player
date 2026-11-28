import { useEffect, useRef, useCallback } from 'react';
import { Platform } from 'react-native';
import { usePlayerStore } from '@/store/playerStore';

let Audio: any = null;
if (Platform.OS !== 'web') {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Audio = require('expo-av').Audio;
}

export function useAudioPlayer() {
  const soundRef = useRef<any>(null);
  const { currentTrack, isPlaying, position: storedPosition, volume, setPlaying, setPosition, setDuration, next, repeatMode } = usePlayerStore();

  const loadTrack = useCallback(async (track: typeof currentTrack) => {
    if (!track || Platform.OS === 'web') return;
    try {
      if (soundRef.current) { await soundRef.current.unloadAsync(); soundRef.current = null; }
      const { sound } = await Audio.Sound.createAsync({ uri: track.uri }, { shouldPlay: false, volume, progressUpdateIntervalMillis: 500 }, onPlaybackStatusUpdate);
      soundRef.current = sound;
    } catch (e) { console.error('Erro ao carregar:', e); next(); }
  }, [volume, next]);

  const onPlaybackStatusUpdate = useCallback((status: any) => {
    if (!status.isLoaded) return;
    setDuration(status.durationMillis || 0);
    setPosition(status.positionMillis || 0);
    if (status.didJustFinish && !status.isLooping) {
      if (repeatMode === 'one') { soundRef.current?.setPositionAsync(0); soundRef.current?.playAsync(); }
      else next();
    }
  }, [setDuration, setPosition, next, repeatMode]);

  useEffect(() => { if (currentTrack && Platform.OS !== 'web') loadTrack(currentTrack); return () => {}; }, [currentTrack, loadTrack]);
  useEffect(() => { if (soundRef.current && Platform.OS !== 'web') isPlaying ? soundRef.current.playAsync().catch(console.error) : soundRef.current.pauseAsync().catch(console.error); }, [isPlaying]);
  useEffect(() => { if (soundRef.current && Platform.OS !== 'web') soundRef.current?.setVolumeAsync(volume).catch(console.error); }, [volume]);
  useEffect(() => { if (soundRef.current && storedPosition > 0 && Platform.OS !== 'web') soundRef.current.getStatusAsync().then((s: any) => s.isLoaded && Math.abs((s.positionMillis||0)-storedPosition)>500 && soundRef.current?.setPositionAsync(storedPosition)); }, [storedPosition]);

  const seek = useCallback(async (p: number) => { if (Platform.OS !== 'web') soundRef.current?.setPositionAsync(p); }, []);
  const setRate = useCallback(async (r: number) => { if (Platform.OS !== 'web') soundRef.current?.setRateAsync(r, false); }, []);
  const cleanup = useCallback(async () => { if (Platform.OS !== 'web') { await soundRef.current?.unloadAsync(); soundRef.current = null; } }, []);

  return { seek, setRate, cleanup };
}

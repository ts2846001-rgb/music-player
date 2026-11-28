import { useEffect, useState, useCallback } from 'react';
import { Platform } from 'react-native';
import type { MusicTrack } from '@/types/music';

// Mock data for web
const mockTracks: MusicTrack[] = [
  { id: '1', title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', artwork: 'https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb36', duration: 200000, uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', dateAdded: Date.now() - 86400000, trackNumber: 1, genre: 'Pop' },
  { id: '2', title: 'Levitating', artist: 'Dua Lipa', album: 'Future Nostalgia', artwork: 'https://i.scdn.co/image/ab67616d0000b273bd0e8a1f8b5f5f1e8c1f8b5f', duration: 203000, uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', dateAdded: Date.now() - 172800000, trackNumber: 2, genre: 'Pop' },
  { id: '3', title: 'Good 4 U', artist: 'Olivia Rodrigo', album: 'SOUR', artwork: 'https://i.scdn.co/image/ab67616d0000b273c4f1b8e1f8b5f5f1e8c1f8b5f', duration: 178000, uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', dateAdded: Date.now() - 259200000, trackNumber: 3, genre: 'Pop' },
  { id: '4', title: 'Stay', artist: 'The Kid LAROI, Justin Bieber', album: 'F*CK LOVE 3+', artwork: 'https://i.scdn.co/image/ab67616d0000b273d4f1b8e1f8b5f5f1e8c1f8b5f', duration: 138000, uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', dateAdded: Date.now() - 345600000, trackNumber: 4, genre: 'Pop' },
  { id: '5', title: 'Industry Baby', artist: 'Lil Nas X, Jack Harlow', album: 'MONTERO', artwork: 'https://i.scdn.co/image/ab67616d0000b273e4f1b8e1f8b5f5f1e8c1f8b5f', duration: 210000, uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', dateAdded: Date.now() - 432000000, trackNumber: 5, genre: 'Hip Hop' },
];

let MediaLibrary: any = null;
let database: any = null;
let TrackModel: any = null;

if (Platform.OS !== 'web') {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  MediaLibrary = require('expo-media-library');
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  database = require('@/lib/database').database;
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  TrackModel = require('@/lib/models/Track').TrackModel;
}

const assetToTrack = (asset: any): MusicTrack => ({
  id: asset.id,
  title: asset.filename?.replace(/\.[^/.]+$/, '') || 'Desconhecido',
  artist: 'Artista desconhecido',
  album: undefined,
  artwork: asset.uri,
  duration: asset.duration ? Math.round(asset.duration * 1000) : 0,
  uri: asset.uri,
  dateAdded: asset.creationTime ? new Date(asset.creationTime).getTime() : Date.now(),
  trackNumber: undefined,
  genre: undefined,
});

export function useMediaLibrary() {
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [permission, setPermission] = useState<any>(null);

  const requestPermission = useCallback(async () => {
    if (Platform.OS === 'web') { setPermission({ granted: true }); return true; }
    const { status, ...perm } = await MediaLibrary.requestPermissionsAsync();
    setPermission(perm); return status === 'granted';
  }, []);

  const fetchTracks = useCallback(async () => {
    if (Platform.OS === 'web') { setTracks(mockTracks); setLoading(false); return; }
    const hasPermission = permission?.granted ?? await requestPermission();
    if (!hasPermission) { setLoading(false); return; }
    try {
      const assets = await MediaLibrary.getAssetsAsync({ mediaType: 'audio', first: 1000, sortBy: 'creationTime', sortOrder: 'desc' });
      const musicTracks = assets.assets.filter((a: any) => a.duration && a.duration > 10).map(assetToTrack);
      setTracks(musicTracks); await saveTracksToDB(musicTracks);
    } catch (e) { console.error('Erro ao buscar:', e); } finally { setLoading(false); }
  }, [permission, requestPermission]);

  const saveTracksToDB = async (musicTracks: MusicTrack[]) => {
    if (Platform.OS === 'web') return;
    await database.write(async () => {
      const existing = await database.get<TrackModel>('tracks').query().fetch();
      await database.batch(...existing.map((t: any) => t.prepareDestroyPermanently()), ...musicTracks.map((t: any) => database.get<TrackModel>('tracks').prepareCreate((x: any) => {
        x.title = t.title; x.artist = t.artist; x.album = t.album; x.artwork = t.artwork;
        x.duration = t.duration; x.uri = t.uri; x.dateAdded = t.dateAdded;
        x.trackNumber = t.trackNumber; x.genre = t.genre;
      })));
    });
  };

  const loadTracksFromDB = useCallback(async () => {
    if (Platform.OS === 'web') { setTracks(mockTracks); setLoading(false); return; }
    const dbTracks = await database.get<TrackModel>('tracks').query().fetch();
    setTracks(dbTracks.map((t: any) => ({ id: t.id, title: t.title, artist: t.artist, album: t.album, artwork: t.artwork, duration: t.duration, uri: t.uri, dateAdded: t.dateAdded, trackNumber: t.trackNumber, genre: t.genre })));
    setLoading(false);
  }, []);

  useEffect(() => { loadTracksFromDB(); fetchTracks(); }, [loadTracksFromDB, fetchTracks]);
  useEffect(() => { if (Platform.OS !== 'web' && MediaLibrary) { const sub = MediaLibrary.addListener(() => fetchTracks()); return () => sub.remove(); } }, [fetchTracks]);

  return { tracks, loading, permission, requestPermission, fetchTracks };
}

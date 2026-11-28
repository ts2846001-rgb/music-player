import { useEffect, useState, useCallback } from 'react';
import * as MediaLibrary from 'expo-media-library';
import { database } from '@/lib/database';
import { TrackModel } from '@/lib/models/Track';
import type { MusicTrack } from '@/types/music';

export function useMediaLibrary() {
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [permission, setPermission] = useState<MediaLibrary.PermissionResponse | null>(null);

  const assetToTrack = (asset: MediaLibrary.Asset): MusicTrack => ({
    id: asset.id, title: asset.filename?.replace(/\.[^/.]+$/, '') || 'Desconhecido',
    artist: 'Artista desconhecido', album: undefined, artwork: asset.uri,
    duration: asset.duration ? Math.round(asset.duration * 1000) : 0,
    uri: asset.uri, dateAdded: asset.creationTime ? new Date(asset.creationTime).getTime() : Date.now(),
    trackNumber: undefined, genre: undefined,
  });

  const requestPermission = useCallback(async () => {
    const { status, ...perm } = await MediaLibrary.requestPermissionsAsync();
    setPermission(perm); return status === 'granted';
  }, []);

  const fetchTracks = useCallback(async () => {
    const hasPermission = permission?.granted ?? await requestPermission();
    if (!hasPermission) { setLoading(false); return; }
    try {
      const assets = await MediaLibrary.getAssetsAsync({ mediaType: 'audio', first: 1000, sortBy: 'creationTime', sortOrder: 'desc' });
      const musicTracks = assets.assets.filter(a => a.duration && a.duration > 10).map(assetToTrack);
      setTracks(musicTracks); await saveTracksToDB(musicTracks);
    } catch (e) { console.error('Erro ao buscar:', e); } finally { setLoading(false); }
  }, [permission, requestPermission]);

  const saveTracksToDB = async (musicTracks: MusicTrack[]) => {
    await database.write(async () => {
      const existing = await database.get<TrackModel>('tracks').query().fetch();
      await database.batch(...existing.map(t => t.prepareDestroyPermanently()), ...musicTracks.map(t => database.get<TrackModel>('tracks').prepareCreate(x => {
        x.title = t.title; x.artist = t.artist; x.album = t.album; x.artwork = t.artwork;
        x.duration = t.duration; x.uri = t.uri; x.dateAdded = t.dateAdded;
        x.trackNumber = t.trackNumber; x.genre = t.genre;
      })));
    });
  };

  const loadTracksFromDB = useCallback(async () => {
    const dbTracks = await database.get<TrackModel>('tracks').query().fetch();
    setTracks(dbTracks.map(t => ({ id: t.id, title: t.title, artist: t.artist, album: t.album, artwork: t.artwork, duration: t.duration, uri: t.uri, dateAdded: t.dateAdded, trackNumber: t.trackNumber, genre: t.genre })));
    setLoading(false);
  }, []);

  useEffect(() => { loadTracksFromDB(); fetchTracks(); }, [loadTracksFromDB, fetchTracks]);
  useEffect(() => { const sub = MediaLibrary.addListener(() => fetchTracks()); return () => sub.remove(); }, [fetchTracks]);

  return { tracks, loading, permission, requestPermission, fetchTracks };
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album?: string;
  artwork?: string;
  duration: number;
  uri: string;
  dateAdded: number;
  trackNumber?: number;
  genre?: string;
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
  artwork?: string;
}

export interface PlayerState {
  currentTrack: MusicTrack | null;
  queue: MusicTrack[];
  currentIndex: number;
  isPlaying: boolean;
  position: number;
  duration: number;
  volume: number;
  repeatMode: RepeatMode;
  shuffle: boolean;
}

export type RepeatMode = 'off' | 'one' | 'all';

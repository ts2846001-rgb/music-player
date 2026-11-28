import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { MusicTrack, PlayerState, RepeatMode } from '@/types/music';

interface PlayerStore extends PlayerState {
  setQueue: (tracks: MusicTrack[], startIndex?: number) => void;
  playTrack: (track: MusicTrack, queue?: MusicTrack[]) => void;
  togglePlay: () => void;
  setPlaying: (playing: boolean) => void;
  setPosition: (position: number) => void;
  setDuration: (duration: number) => void;
  next: () => void;
  previous: () => void;
  seek: (position: number) => void;
  setVolume: (volume: number) => void;
  toggleShuffle: () => void;
  cycleRepeatMode: () => void;
  setRepeatMode: (mode: RepeatMode) => void;
  addToQueue: (track: MusicTrack) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  moveQueueItem: (fromIndex: number, toIndex: number) => void;
}

const initialState: PlayerState = {
  currentTrack: null, queue: [], currentIndex: -1, isPlaying: false,
  position: 0, duration: 0, volume: 1, repeatMode: 'off', shuffle: false,
};

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      setQueue: (tracks, startIndex = 0) => {
        if (!tracks.length) return;
        const index = Math.max(0, Math.min(startIndex, tracks.length - 1));
        set({ queue: tracks, currentIndex: index, currentTrack: tracks[index], position: 0 });
      },
      playTrack: (track, queue) => {
        if (queue?.length) {
          const index = queue.findIndex(t => t.id === track.id);
          set({ queue, currentIndex: index >= 0 ? index : 0, currentTrack: track, position: 0, isPlaying: true });
        } else {
          set({ currentTrack: track, queue: [track], currentIndex: 0, position: 0, isPlaying: true });
        }
      },
      togglePlay: () => set(s => ({ isPlaying: !s.isPlaying })),
      setPlaying: (p) => set({ isPlaying: p }),
      setPosition: (p) => set({ position: p }),
      setDuration: (d) => set({ duration: d }),
      next: () => {
        const { queue, currentIndex, repeatMode, shuffle } = get();
        if (!queue.length) return;
        let nextIndex = shuffle ? Math.floor(Math.random() * queue.length) : currentIndex + 1;
        if (nextIndex >= queue.length) {
          if (repeatMode === 'all') nextIndex = 0; else return;
        }
        set({ currentIndex: nextIndex, currentTrack: queue[nextIndex], position: 0 });
      },
      previous: () => {
        const { queue, currentIndex, position, repeatMode } = get();
        if (!queue.length) return;
        if (position > 3000) { set({ position: 0 }); return; }
        let prevIndex = currentIndex - 1;
        if (prevIndex < 0) { if (repeatMode === 'all') prevIndex = queue.length - 1; else return; }
        set({ currentIndex: prevIndex, currentTrack: queue[prevIndex], position: 0 });
      },
      seek: (p) => set({ position: p }),
      setVolume: (v) => set({ volume: Math.max(0, Math.min(1, v)) }),
      toggleShuffle: () => set(s => ({ shuffle: !s.shuffle })),
      cycleRepeatMode: () => set(s => {
        const modes: RepeatMode[] = ['off', 'all', 'one'];
        return { repeatMode: modes[(modes.indexOf(s.repeatMode) + 1) % 3] };
      }),
      setRepeatMode: (m) => set({ repeatMode: m }),
      addToQueue: (t) => set(s => ({ queue: [...s.queue, t] })),
      removeFromQueue: (i) => set(s => {
        const nq = s.queue.filter((_, j) => j !== i);
        let ni = s.currentIndex;
        if (i < s.currentIndex) ni--;
        else if (i === s.currentIndex && nq.length) ni = Math.min(s.currentIndex, nq.length - 1);
        return { queue: nq, currentIndex: nq.length ? ni : -1, currentTrack: nq.length ? nq[ni] : null };
      }),
      clearQueue: () => set({ queue: [], currentIndex: -1, currentTrack: null, position: 0, duration: 0, isPlaying: false }),
      moveQueueItem: (from, to) => set(s => {
        const nq = [...s.queue]; const [item] = nq.splice(from, 1); nq.splice(to, 0, item);
        let ni = s.currentIndex;
        if (from === s.currentIndex) ni = to;
        else if (from < s.currentIndex && to >= s.currentIndex) ni--;
        else if (from > s.currentIndex && to <= s.currentIndex) ni++;
        return { queue: nq, currentIndex: ni };
      }),
    }),
    { name: 'player-storage', storage: createJSONStorage(() => ({ getItem: () => null, setItem: () => {}, removeItem: () => {} })), partialize: (s) => ({ volume: s.volume, repeatMode: s.repeatMode, shuffle: s.shuffle }) }
  )
);

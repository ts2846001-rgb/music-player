# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Music Player app built with **Expo SDK 58**, **React Native 0.88**, **Expo Router**, **TypeScript**. Features offline-first local database (WatermelonDB), global state (Zustand), audio playback (expo-av), and media library access (expo-media-library).

## Commands

```bash
# Development
npx expo start              # Start dev server
npx expo start --web        # Start web bundler
npx expo run:android        # Build & run on Android (requires Android Studio)
npx expo run:ios            # Build & run on iOS (requires Xcode)
npx expo lint               # Lint code
npx tsc --noEmit            # Type-check only

# Dependencies
npx expo install <pkg>      # Always use - resolves SDK-compatible versions
npx expo-doctor             # Diagnose dependency/config issues
npx expo install --fix      # Fix incompatible versions

# Database patches (WatermelonDB BuildConfig fix for RN 0.88+)
npx patch-package           # Apply patches manually
npm ci                      # Reinstall + apply patches via postinstall
```

## Architecture

### Routing (Expo Router)
- `src/app/` — all routes (file-based routing)
- `src/app/_layout.tsx` — Root Stack navigator + providers (PaperProvider, SafeAreaProvider, AudioPlayer init, persistent PlayerControls)
- `src/app/(tabs)/_layout.tsx` — Bottom tabs navigator (Library, Playlists, Search, Settings)
- Each file in `(tabs)/` is a tab screen

### State Management
- **Zustand** (`src/store/playerStore.ts`) — Global player state: queue, currentTrack, position, volume, repeatMode, shuffle. Persists volume/repeat/shuffle via `persist` middleware.
- **WatermelonDB** (`src/lib/database.ts`) — Local SQLite database with JSI for performance. Models: `TrackModel`, `PlaylistModel`. Schema in `src/lib/schema.ts`.

### Key Hooks
- `useAudioPlayer` (`src/hooks/useAudioPlayer.ts`) — expo-av Sound lifecycle: load, play/pause, seek, volume, auto-next on finish, repeat modes.
- `useMediaLibrary` (`src/hooks/useMediaLibrary.ts`) — expo-media-library: permission request, fetch audio assets, sync to WatermelonDB, listen for library changes.

### Components
- `TrackList` (`src/components/TrackList.tsx`) — Reusable FlatList for tracks with artwork, title, artist, play indicator.
- `PlayerControls` (`src/components/PlayerControls.tsx`) — Persistent bottom player: artwork, title, progress slider, play/pause, next/prev, shuffle, repeat, volume slider.

### Type Definitions
- `src/types/music.ts` — `MusicTrack`, `Playlist`, `PlayerState`, `RepeatMode`

### Utilities
- `src/utils/format.ts` — `formatDuration(ms)`, `formatDate(ts)`

## Platform-Specific Notes

### Web Compatibility
- `babel.config.js` conditionally loads `@babel/plugin-proposal-decorators` only for native (not web) via `EXPO_PLATFORM` detection.
- `useMediaLibrary` returns mock data on web; `useAudioPlayer` uses HTML5 Audio via expo-av polyfill.
- `react-native-web` required in dependencies.

### Native Modules (require development build)
- `expo-av`, `expo-media-library`, `expo-file-system`, `@nozbe/watermelondb` (JSI) — **not available in Expo Go**. Use `npx expo run:android|ios` or EAS development build.

### WatermelonDB Patch
- Patch file: `patches/watermelondb+0.28.1-0.patch` — replaces `BuildConfig.DEBUG` with `false` (not available in new architecture).
- Applied automatically via `postinstall` script (`patch-package`).

## Code Style
- TypeScript strict mode, path alias `@/*` → `src/*`
- React Native Paper for UI components (theme: `#1DB954` primary)
- react-native-reanimated for animations (plugin in babel)
- Module resolver alias configured in babel & tsconfig

## Important Files to Know
- `src/app/_layout.tsx` — App entry, providers, persistent player
- `src/store/playerStore.ts` — All player actions (queue, playback, repeat, shuffle)
- `src/hooks/useAudioPlayer.ts` — Audio engine integration
- `src/hooks/useMediaLibrary.ts` — Device music sync
- `src/lib/database.ts` — WatermelonDB setup
- `patches/watermelondb+0.28.1-0.patch` — Native patch

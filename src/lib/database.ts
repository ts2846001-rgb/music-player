import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { schema } from './schema';
import { TrackModel } from './models/Track';
import { PlaylistModel } from './models/Playlist';

const adapter = new SQLiteAdapter({
  schema,
  jsi: true,
  onSetUpError: (error) => console.error('Database setup error:', error),
});

export const database = new Database({
  adapter,
  modelClasses: [TrackModel, PlaylistModel],
});

export type { TrackModel } from './models/Track';
export type { PlaylistModel } from './models/Playlist';

import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'tracks',
      columns: [
        { name: 'title', type: 'string' },
        { name: 'artist', type: 'string' },
        { name: 'album', type: 'string', isOptional: true },
        { name: 'artwork', type: 'string', isOptional: true },
        { name: 'duration', type: 'number' },
        { name: 'uri', type: 'string' },
        { name: 'date_added', type: 'number' },
        { name: 'track_number', type: 'number', isOptional: true },
        { name: 'genre', type: 'string', isOptional: true },
        { name: 'playlist_id', type: 'string', isOptional: true },
      ],
    }),
    tableSchema({
      name: 'playlists',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'track_ids', type: 'string' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
        { name: 'artwork', type: 'string', isOptional: true },
      ],
    }),
  ],
});

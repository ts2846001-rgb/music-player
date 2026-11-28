import { Model } from '@nozbe/watermelondb';
import { field, text, date, readonly } from '@nozbe/watermelondb/decorators';

export class TrackModel extends Model {
  static table = 'tracks';

  @text('title') title!: string;
  @text('artist') artist!: string;
  @text('album') album?: string;
  @text('artwork') artwork?: string;
  @field('duration') duration!: number;
  @text('uri') uri!: string;
  @field('date_added') dateAdded!: number;
  @field('track_number') trackNumber?: number;
  @text('genre') genre?: string;
  @text('playlist_id') playlistId?: string;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;
}

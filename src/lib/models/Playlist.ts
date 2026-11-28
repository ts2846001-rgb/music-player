import { Model } from '@nozbe/watermelondb';
import { field, text, date, readonly } from '@nozbe/watermelondb/decorators';

export class PlaylistModel extends Model {
  static table = 'playlists';

  @text('name') name!: string;
  @text('track_ids') trackIds!: string;
  @field('created_at') createdAt!: number;
  @field('updated_at') updatedAt!: number;
  @text('artwork') artwork?: string;

  @readonly @date('created_at_raw') createdAtRaw!: Date;
  @readonly @date('updated_at_raw') updatedAtRaw!: Date;

  get trackIdsArray(): string[] {
    try { return JSON.parse(this.trackIds); } catch { return []; }
  }
  set trackIdsArray(ids: string[]) { this.trackIds = JSON.stringify(ids); }
}

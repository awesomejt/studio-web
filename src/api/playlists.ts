import { playlistsClient } from './services';

export interface PlaylistItem {
  id: number;
  playlist_id: number;
  position: number;
  video_ref_id?: number;
  notes?: string;
  cached_title?: string;
  cached_status?: string;
  cached_duration_seconds?: number;
  cached_youtube_video_id?: string;
  cache_refreshed_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Playlist {
  id: number;
  organization_id: number;
  title: string;
  slug: string;
  description?: string;
  status: string;
  visibility?: string;
  youtube_playlist_id?: string;
  relative_path?: string;
  extra?: Record<string, unknown>;
  items?: PlaylistItem[];
  created_at?: string;
  updated_at?: string;
}

export interface RefreshReport {
  refreshed: number;
  items: Array<{ item_id: number; status: string; video_ref_id?: number }>;
}

const api = playlistsClient.fetch;

export const playlistsApi = {
  list: () => api<Playlist[]>('/playlists/'),
  get: (id: number) => api<Playlist>(`/playlists/${id}`),
  create: (body: Partial<Playlist>) =>
    api<Playlist>('/playlists/', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: number, body: Partial<Playlist>) =>
    api<Playlist>(`/playlists/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  archive: (id: number) =>
    api<Playlist>(`/playlists/${id}/archive`, { method: 'POST' }),
  delete: (id: number) =>
    api<void>(`/playlists/${id}`, { method: 'DELETE' }),
  items: (id: number) => api<PlaylistItem[]>(`/playlists/${id}/items`),
  addItem: (id: number, body: { video_ref_id?: number; title?: string; notes?: string }) =>
    api<PlaylistItem>(`/playlists/${id}/items`, { method: 'POST', body: JSON.stringify(body) }),
  removeItem: (id: number, itemId: number) =>
    api<void>(`/playlists/${id}/items/${itemId}`, { method: 'DELETE' }),
  reorder: (id: number, ids: number[]) =>
    api<PlaylistItem[]>(`/playlists/${id}/items/order`, {
      method: 'PUT',
      body: JSON.stringify({ ids }),
    }),
  refresh: (id: number) =>
    api<RefreshReport>(`/playlists/${id}/refresh-items`, { method: 'POST' }),
};

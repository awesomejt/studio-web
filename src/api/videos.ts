import { videosClient } from './services';

export interface VideoAsset {
  asset_type: string;
  progress: string;
  notes?: string;
  updated_at?: string;
}

export interface Video {
  id: number;
  organization_id: number;
  title: string;
  short_name?: string;
  slug: string;
  description?: string;
  status: string;
  target_platform?: string;
  duration_seconds?: number;
  relative_path?: string;
  tags?: Record<string, unknown>;
  instructors?: Record<string, unknown>;
  extra?: Record<string, unknown>;
  assets?: VideoAsset[];
  created_at?: string;
  updated_at?: string;
}

export interface VideoSnapshot {
  id: number;
  slug: string;
  title: string;
  status: string;
  duration_seconds?: number;
  target_platform?: string;
}

export interface VideoListParams {
  status?: string;
  tag?: string;
  platform?: string;
  q?: string;
}

const api = videosClient.fetch;

export const videosApi = {
  list: (params?: VideoListParams) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return api<Video[]>(`/videos/${qs ? `?${qs}` : ''}`);
  },
  get: (id: number) => api<Video>(`/videos/${id}`),
  create: (body: Partial<Video>) =>
    api<Video>('/videos/', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: number, body: Partial<Video>) =>
    api<Video>(`/videos/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  archive: (id: number) =>
    api<Video>(`/videos/${id}/archive`, { method: 'POST' }),
  delete: (id: number) =>
    api<void>(`/videos/${id}`, { method: 'DELETE' }),
  updateAsset: (id: number, assetType: string, progress: string, notes?: string) =>
    api<VideoAsset>(`/videos/${id}/assets/${assetType}`, {
      method: 'PUT',
      body: JSON.stringify({ progress, notes }),
    }),
  snapshot: (id: number) => api<VideoSnapshot>(`/videos/${id}/snapshot`),
};

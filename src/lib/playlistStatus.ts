export const PLAYLIST_STATUSES = [
  'planning', 'assembling', 'publishing', 'published', 'archived',
] as const;

export type PlaylistStatus = (typeof PLAYLIST_STATUSES)[number];

export const PLAYLIST_STATUS_COLORS: Record<PlaylistStatus, string> = {
  planning:   'bg-gray-100 text-gray-600',
  assembling: 'bg-yellow-100 text-yellow-700',
  publishing: 'bg-purple-100 text-purple-700',
  published:  'bg-green-100 text-green-700',
  archived:   'bg-gray-100 text-gray-400',
};

export function playlistStatusColor(status: string): string {
  return PLAYLIST_STATUS_COLORS[status as PlaylistStatus] ?? 'bg-gray-100 text-gray-600';
}

const STALE_MS = 24 * 60 * 60 * 1000;

export function isCacheStale(refreshedAt?: string | null): boolean {
  if (!refreshedAt) return true;
  return Date.now() - new Date(refreshedAt).getTime() > STALE_MS;
}

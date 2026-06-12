import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetchDeps } from '../../hooks/useFetch';
import { videosApi, type Video } from '../../api/videos';
import { StatusBadge } from '@studio/ui-core';
import { videoStatusColor, VIDEO_STATUSES } from '../../lib/videoStatus';
import { formatDuration } from '@studio/ui-core';

interface Filters {
  status: string;
  platform: string;
  q: string;
}

function VideoRow({ video }: { video: Video }) {
  return (
    <tr className="hover:bg-gray-50">
      <td className="py-3 px-4">
        <Link to={`/videos/${video.id}`} className="font-medium text-blue-700 hover:underline">
          {video.title}
        </Link>
        {video.short_name && (
          <span className="ml-2 text-xs text-gray-400 font-mono">{video.short_name}</span>
        )}
      </td>
      <td className="py-3 px-4">
        <StatusBadge status={video.status} colorClass={videoStatusColor(video.status)} />
      </td>
      <td className="py-3 px-4 text-sm text-gray-500">{video.target_platform ?? '—'}</td>
      <td className="py-3 px-4 text-sm text-gray-500 tabular-nums">
        {video.duration_seconds ? formatDuration(video.duration_seconds) : '—'}
      </td>
    </tr>
  );
}

export function VideoList() {
  const [filters, setFilters] = useState<Filters>({ status: '', platform: '', q: '' });

  const { data: videos, loading, error } = useFetchDeps(
    () => videosApi.list({
      status: filters.status || undefined,
      platform: filters.platform || undefined,
      q: filters.q || undefined,
    }),
    [filters.status, filters.platform, filters.q],
  );

  const list = videos ?? [];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold text-gray-800">Videos</h1>
        <span className="text-sm text-gray-400">{loading ? 'Loading…' : `${list.length} video${list.length !== 1 ? 's' : ''}`}</span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input
          type="search"
          placeholder="Search…"
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm w-48"
          value={filters.q}
          onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
        />
        <select
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
        >
          <option value="">All statuses</option>
          {VIDEO_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
          value={filters.platform}
          onChange={(e) => setFilters((f) => ({ ...f, platform: e.target.value }))}
        >
          <option value="">All platforms</option>
          <option value="youtube">YouTube</option>
          <option value="vimeo">Vimeo</option>
          <option value="internal">Internal</option>
        </select>
      </div>

      {error && (
        <div className="rounded-md border border-red-100 bg-red-50 p-4 text-sm text-red-700 mb-4">
          {error.message}
        </div>
      )}

      {!loading && !error && list.length === 0 && (
        <p className="text-sm text-gray-500">No videos match the current filters.</p>
      )}

      {list.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="py-2 px-4">Title</th>
                <th className="py-2 px-4">Status</th>
                <th className="py-2 px-4">Platform</th>
                <th className="py-2 px-4">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {list.map((v) => <VideoRow key={v.id} video={v} />)}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

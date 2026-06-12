import { Link } from 'react-router-dom';
import { StatusBadge } from '@studio/ui-core';
import { useFetch } from '../hooks/useFetch';
import { coursesApi, type Course } from '../api/courses';
import { playlistsApi, type Playlist } from '../api/playlists';
import { videosApi, type Video } from '../api/videos';
import { courseStatusColor } from '../lib/courseStatus';
import { playlistStatusColor } from '../lib/playlistStatus';
import { videoStatusColor } from '../lib/videoStatus';

type StatusMap = Record<string, number>;

function countByStatus<T extends { status: string }>(items: T[]): StatusMap {
  return items.reduce<StatusMap>((acc, item) => {
    acc[item.status] = (acc[item.status] ?? 0) + 1;
    return acc;
  }, {});
}

function StatusBar({ count, total }: { count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex-1 h-1 rounded-full bg-gray-100 overflow-hidden">
      <div className="h-1 rounded-full bg-current opacity-40" style={{ width: `${pct}%` }} />
    </div>
  );
}

function ServiceCard({
  title,
  href,
  total,
  byStatus,
  colorFn,
  loading,
  error,
}: {
  title: string;
  href: string;
  total: number;
  byStatus: StatusMap;
  colorFn: (s: string) => string;
  loading: boolean;
  error: Error | null;
}) {
  const topStatuses = Object.entries(byStatus)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-800">{title}</h2>
        <Link to={href} className="text-xs text-blue-600 hover:underline">
          View all →
        </Link>
      </div>

      {error ? (
        <p className="text-sm text-red-500">{error.message}</p>
      ) : loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-4 rounded bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <p className="text-3xl font-bold text-gray-900 tabular-nums">{total}</p>
          {topStatuses.length > 0 ? (
            <ul className="space-y-2">
              {topStatuses.map(([status, count]) => (
                <li key={status} className="flex items-center gap-2">
                  <StatusBadge status={status} colorClass={colorFn(status)} />
                  <StatusBar count={count} total={total} />
                  <span className="text-xs tabular-nums text-gray-500 w-5 text-right">{count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400">No items yet.</p>
          )}
        </>
      )}
    </div>
  );
}

export function Dashboard() {
  const videos = useFetch<Video[]>(() => videosApi.list());
  const playlists = useFetch<Playlist[]>(() => playlistsApi.list());
  const courses = useFetch<Course[]>(() => coursesApi.list());

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <ServiceCard
          title="Videos"
          href="/videos"
          total={videos.data?.length ?? 0}
          byStatus={countByStatus(videos.data ?? [])}
          colorFn={videoStatusColor}
          loading={videos.loading}
          error={videos.error}
        />
        <ServiceCard
          title="Playlists"
          href="/playlists"
          total={playlists.data?.length ?? 0}
          byStatus={countByStatus(playlists.data ?? [])}
          colorFn={playlistStatusColor}
          loading={playlists.loading}
          error={playlists.error}
        />
        <ServiceCard
          title="Courses"
          href="/courses"
          total={courses.data?.length ?? 0}
          byStatus={countByStatus(courses.data ?? [])}
          colorFn={courseStatusColor}
          loading={courses.loading}
          error={courses.error}
        />
      </div>
    </div>
  );
}

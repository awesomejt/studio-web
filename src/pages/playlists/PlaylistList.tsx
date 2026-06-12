import { Link } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { playlistsApi, type Playlist } from '../../api/playlists';
import { StatusBadge } from '@studio/ui-core';
import { playlistStatusColor } from '../../lib/playlistStatus';

function PlaylistRow({ pl }: { pl: Playlist }) {
  const itemCount = pl.items?.length;
  return (
    <tr className="hover:bg-gray-50">
      <td className="py-3 px-4">
        <Link to={`/playlists/${pl.id}`} className="font-medium text-blue-700 hover:underline">
          {pl.title}
        </Link>
        {pl.youtube_playlist_id && (
          <span className="ml-2 text-xs text-gray-400 font-mono">{pl.youtube_playlist_id}</span>
        )}
      </td>
      <td className="py-3 px-4">
        <StatusBadge status={pl.status} colorClass={playlistStatusColor(pl.status)} />
      </td>
      <td className="py-3 px-4 text-sm text-gray-500">{pl.visibility ?? '—'}</td>
      <td className="py-3 px-4 text-sm text-gray-500 tabular-nums">
        {itemCount != null ? itemCount : '—'}
      </td>
    </tr>
  );
}

export function PlaylistList() {
  const { data: playlists, loading, error } = useFetch(() => playlistsApi.list());
  const list = playlists ?? [];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold text-gray-800">Playlists</h1>
        <span className="text-sm text-gray-400">
          {loading ? 'Loading…' : `${list.length} playlist${list.length !== 1 ? 's' : ''}`}
        </span>
      </div>

      {error && (
        <div className="rounded-md border border-red-100 bg-red-50 p-4 text-sm text-red-700 mb-4">
          {error.message}
        </div>
      )}

      {!loading && !error && list.length === 0 && (
        <p className="text-sm text-gray-500">No playlists yet.</p>
      )}

      {list.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="py-2 px-4">Title</th>
                <th className="py-2 px-4">Status</th>
                <th className="py-2 px-4">Visibility</th>
                <th className="py-2 px-4">Items</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {list.map((pl) => <PlaylistRow key={pl.id} pl={pl} />)}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

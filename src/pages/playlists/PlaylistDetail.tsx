import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  TodoPanel,
  DetailShell,
  DetailLoading,
  DetailError,
  StatusBadge,
  formatDuration,
} from '@studio/ui-core';
import { useFetch } from '../../hooks/useFetch';
import { playlistsApi, type Playlist, type PlaylistItem, type RefreshReport } from '../../api/playlists';
import { videosApi } from '../../api/videos';
import { playlistsClient } from '../../api/services';
import { playlistStatusColor, PLAYLIST_STATUSES, isCacheStale } from '../../lib/playlistStatus';
import { videoStatusColor } from '../../lib/videoStatus';

// ── Item row ─────────────────────────────────────────────────────────────────

function ItemRow({
  item,
  index,
  total,
  refreshStatus,
  onMoveUp,
  onMoveDown,
  onRemove,
}: {
  item: PlaylistItem;
  index: number;
  total: number;
  refreshStatus?: string;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}) {
  const isLinked = !!item.video_ref_id;
  const title = item.cached_title ?? (isLinked ? `Video #${item.video_ref_id}` : 'Placeholder');
  const stale = isCacheStale(item.cache_refreshed_at);

  return (
    <tr className="hover:bg-gray-50">
      <td className="py-2 px-3 text-xs text-gray-400 tabular-nums w-8">{index + 1}</td>
      <td className="py-2 px-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-800">{title}</span>
          {isLinked && stale && (
            <span className="text-xs bg-yellow-50 text-yellow-600 border border-yellow-200 rounded px-1">stale</span>
          )}
          {!isLinked && (
            <span className="text-xs bg-gray-100 text-gray-500 rounded px-1">placeholder</span>
          )}
          {refreshStatus && (
            <span className={`text-xs rounded px-1 ${
              refreshStatus === 'refreshed' ? 'bg-green-50 text-green-700' :
              refreshStatus === 'missing'   ? 'bg-red-50 text-red-600' :
                                             'bg-gray-50 text-gray-500'
            }`}>{refreshStatus}</span>
          )}
        </div>
        {item.notes && <p className="text-xs text-gray-400 mt-0.5">{item.notes}</p>}
      </td>
      <td className="py-2 px-3">
        {item.cached_status && (
          <StatusBadge status={item.cached_status} colorClass={videoStatusColor(item.cached_status)} />
        )}
      </td>
      <td className="py-2 px-3 text-xs text-gray-500 tabular-nums">
        {item.cached_duration_seconds ? formatDuration(item.cached_duration_seconds) : '—'}
      </td>
      <td className="py-2 px-3">
        <div className="flex gap-1">
          <button
            onClick={onMoveUp} disabled={index === 0}
            className="px-1.5 py-0.5 text-xs border border-gray-200 rounded hover:bg-gray-100 disabled:opacity-30"
          >↑</button>
          <button
            onClick={onMoveDown} disabled={index === total - 1}
            className="px-1.5 py-0.5 text-xs border border-gray-200 rounded hover:bg-gray-100 disabled:opacity-30"
          >↓</button>
          <button
            onClick={onRemove}
            className="px-1.5 py-0.5 text-xs border border-red-100 text-red-500 rounded hover:bg-red-50"
          >✕</button>
        </div>
      </td>
    </tr>
  );
}

// ── Add item form ─────────────────────────────────────────────────────────────

function AddItemForm({ playlistId, onAdded }: { playlistId: number; onAdded: () => void }) {
  const [mode, setMode] = useState<'linked' | 'placeholder'>('linked');
  const [title, setTitle] = useState('');
  const [videoSearch, setVideoSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{ id: number; title: string; status: string }>>([]);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!videoSearch.trim()) return;
    setSearching(true);
    try {
      const results = await videosApi.list({ q: videoSearch });
      setSearchResults(results.map((v) => ({ id: v.id, title: v.title, status: v.status })));
    } finally {
      setSearching(false);
    }
  }, [videoSearch]);

  const handleAddLinked = async (videoId: number) => {
    setAdding(true);
    try {
      await playlistsApi.addItem(playlistId, { video_ref_id: videoId });
      setVideoSearch('');
      setSearchResults([]);
      onAdded();
    } finally {
      setAdding(false);
    }
  };

  const handleAddPlaceholder = async () => {
    if (!title.trim()) return;
    setAdding(true);
    try {
      await playlistsApi.addItem(playlistId, { title: title.trim() });
      setTitle('');
      onAdded();
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="flex gap-4 mb-3">
        <label className="flex items-center gap-1.5 text-sm cursor-pointer">
          <input type="radio" checked={mode === 'linked'} onChange={() => setMode('linked')} />
          Link video
        </label>
        <label className="flex items-center gap-1.5 text-sm cursor-pointer">
          <input type="radio" checked={mode === 'placeholder'} onChange={() => setMode('placeholder')} />
          Placeholder
        </label>
      </div>

      {mode === 'linked' ? (
        <div>
          <div className="flex gap-2">
            <input
              className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm"
              placeholder="Search videos…"
              value={videoSearch}
              onChange={(e) => setVideoSearch(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void handleSearch(); } }}
            />
            <button
              onClick={() => void handleSearch()}
              disabled={searching || !videoSearch.trim()}
              className="rounded-md bg-gray-700 text-white px-3 py-1.5 text-sm disabled:opacity-50"
            >
              {searching ? '…' : 'Search'}
            </button>
          </div>
          {searchResults.length > 0 && (
            <ul className="mt-2 divide-y divide-gray-100 rounded-md border border-gray-200 bg-white text-sm">
              {searchResults.map((v) => (
                <li key={v.id} className="flex items-center justify-between px-3 py-2 hover:bg-gray-50">
                  <span>{v.title}</span>
                  <button
                    onClick={() => void handleAddLinked(v.id)}
                    disabled={adding}
                    className="text-blue-600 hover:underline text-xs disabled:opacity-50"
                  >
                    Add
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm"
            placeholder="Placeholder title…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void handleAddPlaceholder(); } }}
          />
          <button
            onClick={() => void handleAddPlaceholder()}
            disabled={adding || !title.trim()}
            className="rounded-md bg-gray-700 text-white px-3 py-1.5 text-sm disabled:opacity-50"
          >
            Add
          </button>
        </div>
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export function PlaylistDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const playlistId = parseInt(id ?? '0', 10);

  const { data: playlist, loading, error, reload } = useFetch<Playlist>(
    () => playlistsApi.get(playlistId),
  );

  const itemsFetch = useFetch<PlaylistItem[]>(() => playlistsApi.items(playlistId));
  const [items, setItems] = useState<PlaylistItem[] | null>(null);
  const liveItems = items ?? itemsFetch.data ?? [];

  // Sync local items from server fetch
  if (itemsFetch.data && items === null) {
    setItems([...itemsFetch.data].sort((a, b) => a.position - b.position));
  }

  const [refreshReport, setRefreshReport] = useState<RefreshReport | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);

  const todos = useFetch(() => playlistsClient.todos.list(playlistId));

  const handleStatusChange = useCallback(async (status: string) => {
    if (!playlist) return;
    setStatusSaving(true);
    try {
      await playlistsApi.update(playlist.id, { status });
      reload();
    } finally {
      setStatusSaving(false);
    }
  }, [playlist, reload]);

  const handleMoveUp = useCallback((index: number) => {
    setItems((prev) => {
      if (!prev || index === 0) return prev;
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      void playlistsApi.reorder(playlistId, next.map((i) => i.id));
      return next;
    });
  }, [playlistId]);

  const handleMoveDown = useCallback((index: number) => {
    setItems((prev) => {
      if (!prev || index === prev.length - 1) return prev;
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      void playlistsApi.reorder(playlistId, next.map((i) => i.id));
      return next;
    });
  }, [playlistId]);

  const handleRemove = useCallback(async (item: PlaylistItem) => {
    await playlistsApi.removeItem(playlistId, item.id);
    setItems(null);
    itemsFetch.reload();
  }, [playlistId, itemsFetch]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setRefreshReport(null);
    try {
      const report = await playlistsApi.refresh(playlistId);
      setRefreshReport(report);
      setItems(null);
      itemsFetch.reload();
    } finally {
      setRefreshing(false);
    }
  }, [playlistId, itemsFetch]);

  const handleItemAdded = useCallback(() => {
    setItems(null);
    itemsFetch.reload();
  }, [itemsFetch]);

  if (loading) return <DetailLoading />;
  if (error || !playlist) {
    return (
      <DetailError
        title="Error loading playlist"
        message={error?.message ?? 'Playlist not found.'}
        onBack={() => navigate('/playlists')}
        backLabel="Back to Playlists"
      />
    );
  }

  const refreshStatusMap = new Map(refreshReport?.items.map((r) => [r.item_id, r.status]));

  return (
    <DetailShell onBack={() => navigate('/playlists')} backLabel="Back to Playlists">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{playlist.title}</h1>
          {playlist.description && (
            <p className="mt-1 text-sm text-gray-500">{playlist.description}</p>
          )}
        </div>
        <StatusBadge status={playlist.status} colorClass={playlistStatusColor(playlist.status)} />
      </div>

      <div className="space-y-5">
        {/* Details */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap gap-6 items-end">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Status</dt>
              <div className="mt-1 flex items-center gap-2">
                <select
                  className="rounded-md border border-gray-300 px-2 py-1 text-sm"
                  value={playlist.status}
                  disabled={statusSaving}
                  onChange={(e) => void handleStatusChange(e.target.value)}
                >
                  {PLAYLIST_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                {statusSaving && <span className="text-xs text-gray-400">Saving…</span>}
              </div>
            </div>
            {playlist.visibility && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Visibility</dt>
                <dd className="mt-1 text-sm text-gray-800">{playlist.visibility}</dd>
              </div>
            )}
            {playlist.youtube_playlist_id && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">YouTube ID</dt>
                <dd className="mt-1 font-mono text-sm text-gray-800">{playlist.youtube_playlist_id}</dd>
              </div>
            )}
          </div>
        </div>

        {/* Items */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-800">
              Items ({liveItems.length})
            </h2>
            <button
              onClick={() => void handleRefresh()}
              disabled={refreshing}
              className="text-sm text-blue-600 hover:underline disabled:opacity-50"
            >
              {refreshing ? 'Refreshing…' : 'Refresh snapshots'}
            </button>
          </div>

          {refreshReport && (
            <div className="mb-3 rounded-md border border-green-100 bg-green-50 px-3 py-2 text-sm text-green-700">
              Refresh complete — {refreshReport.refreshed} updated
            </div>
          )}

          {itemsFetch.loading && !liveItems.length ? (
            <p className="text-sm text-gray-400">Loading items…</p>
          ) : liveItems.length === 0 ? (
            <p className="text-sm text-gray-500">No items yet.</p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-gray-200">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="py-2 px-3">#</th>
                    <th className="py-2 px-3">Title</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">Duration</th>
                    <th className="py-2 px-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {liveItems.map((item, i) => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      index={i}
                      total={liveItems.length}
                      refreshStatus={refreshStatusMap.get(item.id)}
                      onMoveUp={() => handleMoveUp(i)}
                      onMoveDown={() => handleMoveDown(i)}
                      onRemove={() => void handleRemove(item)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <AddItemForm playlistId={playlistId} onAdded={handleItemAdded} />
        </div>

        {/* Todos */}
        <TodoPanel
          title={playlist.title}
          todos={todos.data ?? []}
          isLoading={todos.loading}
          error={todos.error}
          onCreate={async (t) => { await playlistsClient.todos.create(playlistId, t); todos.reload(); }}
          onToggle={async (todoId, done) => { await playlistsClient.todos.update(todoId, { is_completed: done }); todos.reload(); }}
          onDelete={async (todoId) => { await playlistsClient.todos.delete(todoId); todos.reload(); }}
        />
      </div>
    </DetailShell>
  );
}

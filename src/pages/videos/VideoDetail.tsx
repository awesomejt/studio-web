import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  AssetProgress,
  TodoPanel,
  DetailShell,
  DetailLoading,
  DetailError,
  StatusBadge,
  formatDuration,
  type AssetType,
  type AssetState,
} from '@studio/ui-core';
import { useFetch } from '../../hooks/useFetch';
import { videosApi, type Video } from '../../api/videos';
import { videosClient } from '../../api/services';
import { videoStatusColor, VIDEO_STATUSES } from '../../lib/videoStatus';

function AuditPanel({ videoId }: { videoId: number }) {
  const { data: events, loading } = useFetch(
    () => videosClient.audit.list({ entity_type: 'video', entity_id: String(videoId), limit: 10 }),
  );

  if (loading) return <p className="text-sm text-gray-400">Loading audit…</p>;
  if (!events?.length) return <p className="text-sm text-gray-400">No audit events.</p>;

  return (
    <ul className="divide-y divide-gray-100 text-sm">
      {events.map((e) => (
        <li key={e.id} className="py-2 flex justify-between gap-4">
          <span className="text-gray-700">
            <span className="font-medium">{e.action}</span>
            {e.actor && <span className="text-gray-400 ml-1">by {e.actor}</span>}
          </span>
          <span className="text-gray-400 tabular-nums shrink-0">
            {new Date(e.created_at).toLocaleString()}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-gray-800">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</dt>
      <dd className="mt-0.5 text-sm text-gray-800">{children}</dd>
    </div>
  );
}

export function VideoDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const videoId = parseInt(id ?? '0', 10);

  const { data: video, loading, error, reload } = useFetch<Video>(
    () => videosApi.get(videoId),
  );

  const [statusSaving, setStatusSaving] = useState(false);

  const handleStatusChange = useCallback(async (status: string) => {
    if (!video) return;
    setStatusSaving(true);
    try {
      await videosApi.update(video.id, { status });
      reload();
    } finally {
      setStatusSaving(false);
    }
  }, [video, reload]);

  const handleAssetChange = useCallback(async (type: AssetType, state: AssetState) => {
    if (!video) return;
    await videosApi.updateAsset(video.id, type, state);
    reload();
  }, [video, reload]);

  // TodoPanel callbacks via shared client
  const todos = useFetch(() => videosClient.todos.list(videoId));

  const handleTodoCreate = async (title: string) => {
    await videosClient.todos.create(videoId, title);
    todos.reload();
  };
  const handleTodoToggle = async (todoId: number, isCompleted: boolean) => {
    await videosClient.todos.update(todoId, { is_completed: isCompleted });
    todos.reload();
  };
  const handleTodoDelete = async (todoId: number) => {
    await videosClient.todos.delete(todoId);
    todos.reload();
  };

  if (loading) return <DetailLoading />;
  if (error || !video) {
    return (
      <DetailError
        title="Error loading video"
        message={error?.message ?? 'Video not found.'}
        onBack={() => navigate('/videos')}
        backLabel="Back to Videos"
      />
    );
  }

  return (
    <DetailShell onBack={() => navigate('/videos')} backLabel="Back to Videos">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{video.title}</h1>
          {video.short_name && (
            <p className="mt-0.5 font-mono text-sm text-gray-400">{video.short_name}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StatusBadge status={video.status} colorClass={videoStatusColor(video.status)} />
        </div>
      </div>

      <div className="space-y-5">
        {/* Metadata + Status */}
        <Section title="Details">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3">
            <Field label="Platform">{video.target_platform ?? '—'}</Field>
            <Field label="Duration">
              {video.duration_seconds ? formatDuration(video.duration_seconds) : '—'}
            </Field>
            <Field label="Path">{video.relative_path ?? '—'}</Field>
            {video.description && (
              <div className="col-span-2 sm:col-span-3">
                <Field label="Description">{video.description}</Field>
              </div>
            )}
          </dl>

          <div className="mt-4 flex items-center gap-3">
            <label className="text-xs font-medium uppercase tracking-wide text-gray-400">Status</label>
            <select
              className="rounded-md border border-gray-300 px-2 py-1 text-sm"
              value={video.status}
              disabled={statusSaving}
              onChange={(e) => void handleStatusChange(e.target.value)}
            >
              {VIDEO_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {statusSaving && <span className="text-xs text-gray-400">Saving…</span>}
          </div>
        </Section>

        {/* Asset Progress */}
        <Section title="Asset Progress">
          <AssetProgress
            progress={video.assets?.reduce<Record<string, string>>((acc, a) => {
              acc[a.asset_type] = a.progress;
              return acc;
            }, {})}
            onChange={(type, state) => void handleAssetChange(type, state)}
          />
        </Section>

        {/* Todos */}
        <TodoPanel
          title={video.title}
          todos={todos.data ?? []}
          isLoading={todos.loading}
          error={todos.error}
          onCreate={handleTodoCreate}
          onToggle={handleTodoToggle}
          onDelete={handleTodoDelete}
        />

        {/* Audit */}
        <Section title="Audit History">
          <AuditPanel videoId={video.id} />
        </Section>
      </div>
    </DetailShell>
  );
}

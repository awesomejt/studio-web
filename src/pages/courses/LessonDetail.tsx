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
import { coursesApi, type Lesson } from '../../api/courses';
import { coursesClient } from '../../api/services';
import { lessonStatusColor, LESSON_STATUSES } from '../../lib/courseStatus';

function AuditPanel({ lessonId }: { lessonId: number }) {
  const { data: events, loading } = useFetch(
    () => coursesClient.audit.list({ entity_type: 'lesson', entity_id: String(lessonId), limit: 10 }),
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

function InstructorsPanel({ instructors }: { instructors: Record<string, unknown> }) {
  const entries = Object.entries(instructors);
  if (!entries.length) return <p className="text-sm text-gray-400">No instructors assigned.</p>;
  return (
    <ul className="divide-y divide-gray-100 text-sm">
      {entries.map(([role, name]) => (
        <li key={role} className="py-2 flex justify-between gap-4">
          <span className="font-medium text-gray-700 capitalize">{role}</span>
          <span className="text-gray-500">{String(name)}</span>
        </li>
      ))}
    </ul>
  );
}

export function LessonDetail() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const navigate = useNavigate();
  const lessonIdNum = parseInt(lessonId ?? '0', 10);
  const courseIdNum = parseInt(courseId ?? '0', 10);

  const { data: lesson, loading, error, reload } = useFetch<Lesson>(
    () => coursesApi.getLesson(lessonIdNum),
  );

  const [statusSaving, setStatusSaving] = useState(false);

  const handleStatusChange = useCallback(async (status: string) => {
    if (!lesson) return;
    setStatusSaving(true);
    try {
      await coursesApi.updateLesson(lessonIdNum, { status });
      reload();
    } finally {
      setStatusSaving(false);
    }
  }, [lesson, lessonIdNum, reload]);

  const handleAssetChange = useCallback(async (type: AssetType, state: AssetState) => {
    await coursesApi.updateLessonAsset(lessonIdNum, type, state);
    reload();
  }, [lessonIdNum, reload]);

  const todos = useFetch(() => coursesClient.todos.list(lessonIdNum));

  if (loading) return <DetailLoading />;
  if (error || !lesson) {
    return (
      <DetailError
        title="Error loading lesson"
        message={error?.message ?? 'Lesson not found.'}
        onBack={() => navigate(`/courses/${courseIdNum}`)}
        backLabel="Back to Course"
      />
    );
  }

  return (
    <DetailShell
      onBack={() => navigate(`/courses/${courseIdNum}`)}
      backLabel="Back to Course"
    >
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{lesson.title}</h1>
          {lesson.short_name && (
            <p className="mt-0.5 font-mono text-sm text-gray-400">{lesson.short_name}</p>
          )}
        </div>
        <StatusBadge status={lesson.status} colorClass={lessonStatusColor(lesson.status)} />
      </div>

      <div className="space-y-5">
        {/* Details + Status */}
        <Section title="Details">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3 mb-4">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Type</dt>
              <dd className="mt-0.5 text-sm text-gray-800">{lesson.lesson_type}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Duration</dt>
              <dd className="mt-0.5 text-sm text-gray-800">
                {lesson.duration_seconds ? formatDuration(lesson.duration_seconds) : '—'}
              </dd>
            </div>
            {lesson.path && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Path</dt>
                <dd className="mt-0.5 font-mono text-sm text-gray-800">{lesson.path}</dd>
              </div>
            )}
          </dl>

          <div className="flex items-center gap-3">
            <label className="text-xs font-medium uppercase tracking-wide text-gray-400">Status</label>
            <select
              className="rounded-md border border-gray-300 px-2 py-1 text-sm"
              value={lesson.status}
              disabled={statusSaving}
              onChange={(e) => void handleStatusChange(e.target.value)}
            >
              {LESSON_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {statusSaving && <span className="text-xs text-gray-400">Saving…</span>}
          </div>
        </Section>

        {/* Asset Progress */}
        <Section title="Asset Progress">
          <AssetProgress
            progress={lesson.assets?.reduce<Record<string, string>>((acc, a) => {
              acc[a.asset_type] = a.progress;
              return acc;
            }, {})}
            onChange={(type, state) => void handleAssetChange(type, state)}
          />
        </Section>

        {/* Instructors */}
        {lesson.instructors && Object.keys(lesson.instructors).length > 0 && (
          <Section title="Instructors">
            <InstructorsPanel instructors={lesson.instructors} />
          </Section>
        )}

        {/* Todos */}
        <TodoPanel
          title={lesson.title}
          todos={todos.data ?? []}
          isLoading={todos.loading}
          error={todos.error}
          onCreate={async (t) => { await coursesClient.todos.create(lessonIdNum, t); todos.reload(); }}
          onToggle={async (todoId, done) => { await coursesClient.todos.update(todoId, { is_completed: done }); todos.reload(); }}
          onDelete={async (todoId) => { await coursesClient.todos.delete(todoId); todos.reload(); }}
        />

        {/* Audit */}
        <Section title="Audit History">
          <AuditPanel lessonId={lessonIdNum} />
        </Section>
      </div>
    </DetailShell>
  );
}

import { useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  TodoPanel,
  DetailShell,
  DetailLoading,
  DetailError,
  StatusBadge,
  formatDuration,
} from '@studio/ui-core';
import { useFetch } from '../../hooks/useFetch';
import { coursesApi, type Course, type Chapter, type Lesson } from '../../api/courses';
import { coursesClient } from '../../api/services';
import { courseStatusColor, COURSE_STATUSES, lessonStatusColor } from '../../lib/courseStatus';

// ── Audit ─────────────────────────────────────────────────────────────────────

function AuditPanel({ courseId }: { courseId: number }) {
  const { data: events, loading } = useFetch(
    () => coursesClient.audit.list({ entity_type: 'course', entity_id: String(courseId), limit: 10 }),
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

// ── Section wrapper ───────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-gray-800">{title}</h2>
      {children}
    </div>
  );
}

// ── Lesson row ────────────────────────────────────────────────────────────────

function LessonRow({
  lesson,
  courseId,
  index,
  total,
  onMoveUp,
  onMoveDown,
}: {
  lesson: Lesson;
  courseId: number;
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  return (
    <tr className="hover:bg-gray-50">
      <td className="py-2 px-3 text-xs text-gray-400 tabular-nums w-8">{lesson.position}</td>
      <td className="py-2 px-3">
        <Link
          to={`/courses/${courseId}/lessons/${lesson.id}`}
          className="text-sm text-blue-700 hover:underline"
        >
          {lesson.title}
        </Link>
        {lesson.short_name && (
          <span className="ml-2 font-mono text-xs text-gray-400">{lesson.short_name}</span>
        )}
      </td>
      <td className="py-2 px-3 text-xs text-gray-500">{lesson.lesson_type}</td>
      <td className="py-2 px-3">
        <StatusBadge status={lesson.status} colorClass={lessonStatusColor(lesson.status)} />
      </td>
      <td className="py-2 px-3 text-xs text-gray-500 tabular-nums">
        {lesson.duration_seconds ? formatDuration(lesson.duration_seconds) : '—'}
      </td>
      <td className="py-2 px-3">
        <div className="flex gap-1">
          <button
            onClick={onMoveUp}
            disabled={index === 0}
            className="px-1.5 py-0.5 text-xs border border-gray-200 rounded hover:bg-gray-100 disabled:opacity-30"
          >↑</button>
          <button
            onClick={onMoveDown}
            disabled={index === total - 1}
            className="px-1.5 py-0.5 text-xs border border-gray-200 rounded hover:bg-gray-100 disabled:opacity-30"
          >↓</button>
        </div>
      </td>
    </tr>
  );
}

// ── Chapter section ───────────────────────────────────────────────────────────

function ChapterSection({
  chapter,
  courseId,
  chapterIndex,
  totalChapters,
  onChapterMoveUp,
  onChapterMoveDown,
}: {
  chapter: Chapter;
  courseId: number;
  chapterIndex: number;
  totalChapters: number;
  onChapterMoveUp: () => void;
  onChapterMoveDown: () => void;
}) {
  const { data: fetchedLessons, reload } = useFetch<Lesson[]>(
    () => coursesApi.lessons(chapter.id),
  );
  const [lessons, setLessons] = useState<Lesson[] | null>(null);

  if (fetchedLessons && lessons === null) {
    setLessons([...fetchedLessons].sort((a, b) => a.position - b.position));
  }

  const liveLessons = lessons ?? [];

  const handleMoveLesson = useCallback((index: number, direction: 'up' | 'down') => {
    setLessons((prev) => {
      if (!prev) return prev;
      const next = [...prev];
      const swapIdx = direction === 'up' ? index - 1 : index + 1;
      if (swapIdx < 0 || swapIdx >= next.length) return prev;
      [next[index], next[swapIdx]] = [next[swapIdx], next[index]];
      void coursesApi.reorderLessons(chapter.id, next.map((l) => l.id)).catch(() => reload());
      return next;
    });
  }, [chapter.id, reload]);

  return (
    <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
      {/* Chapter header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-gray-400 tabular-nums w-5">
            {chapter.position}
          </span>
          <h3 className="font-medium text-gray-800 text-sm">{chapter.title}</h3>
          <span className="text-xs text-gray-400 font-mono">{chapter.slug}</span>
        </div>
        <div className="flex gap-1">
          <button
            onClick={onChapterMoveUp}
            disabled={chapterIndex === 0}
            className="px-1.5 py-0.5 text-xs border border-gray-200 rounded hover:bg-gray-100 disabled:opacity-30"
          >↑</button>
          <button
            onClick={onChapterMoveDown}
            disabled={chapterIndex === totalChapters - 1}
            className="px-1.5 py-0.5 text-xs border border-gray-200 rounded hover:bg-gray-100 disabled:opacity-30"
          >↓</button>
        </div>
      </div>

      {/* Lessons table */}
      {liveLessons.length === 0 ? (
        <p className="px-4 py-3 text-sm text-gray-400">No lessons.</p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400 bg-white">
            <tr>
              <th className="py-1.5 px-3">#</th>
              <th className="py-1.5 px-3">Title</th>
              <th className="py-1.5 px-3">Type</th>
              <th className="py-1.5 px-3">Status</th>
              <th className="py-1.5 px-3">Duration</th>
              <th className="py-1.5 px-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {liveLessons.map((lesson, i) => (
              <LessonRow
                key={lesson.id}
                lesson={lesson}
                courseId={courseId}
                index={i}
                total={liveLessons.length}
                onMoveUp={() => handleMoveLesson(i, 'up')}
                onMoveDown={() => handleMoveLesson(i, 'down')}
              />
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const courseId = parseInt(id ?? '0', 10);

  const { data: course, loading, error, reload } = useFetch<Course>(
    () => coursesApi.get(courseId),
  );

  const chaptersFetch = useFetch<Chapter[]>(() => coursesApi.chapters(courseId));
  const [chapters, setChapters] = useState<Chapter[] | null>(null);

  if (chaptersFetch.data && chapters === null) {
    setChapters([...chaptersFetch.data].sort((a, b) => a.position - b.position));
  }

  const liveChapters = chapters ?? [];

  const [statusSaving, setStatusSaving] = useState(false);

  const todos = useFetch(() => coursesClient.todos.list(courseId));

  const handleStatusChange = useCallback(async (status: string) => {
    if (!course) return;
    setStatusSaving(true);
    try {
      await coursesApi.update(course.id, { status });
      reload();
    } finally {
      setStatusSaving(false);
    }
  }, [course, reload]);

  const handleChapterMove = useCallback((index: number, direction: 'up' | 'down') => {
    setChapters((prev) => {
      if (!prev) return prev;
      const next = [...prev];
      const swapIdx = direction === 'up' ? index - 1 : index + 1;
      if (swapIdx < 0 || swapIdx >= next.length) return prev;
      [next[index], next[swapIdx]] = [next[swapIdx], next[index]];
      void coursesApi.reorderChapters(courseId, next.map((c) => c.id)).catch(() => chaptersFetch.reload());
      return next;
    });
  }, [courseId, chaptersFetch]);

  if (loading) return <DetailLoading />;
  if (error || !course) {
    return (
      <DetailError
        title="Error loading course"
        message={error?.message ?? 'Course not found.'}
        onBack={() => navigate('/courses')}
        backLabel="Back to Courses"
      />
    );
  }

  return (
    <DetailShell onBack={() => navigate('/courses')} backLabel="Back to Courses">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
          {course.abbreviation && (
            <p className="mt-0.5 font-mono text-sm text-gray-400">{course.abbreviation}</p>
          )}
        </div>
        <StatusBadge status={course.status} colorClass={courseStatusColor(course.status)} />
      </div>

      <div className="space-y-5">
        {/* Details */}
        <Section title="Details">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3 mb-4">
            {course.category && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Category</dt>
                <dd className="mt-0.5 text-sm text-gray-800">{course.category}</dd>
              </div>
            )}
            {course.target_platform && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Platform</dt>
                <dd className="mt-0.5 text-sm text-gray-800">{course.target_platform}</dd>
              </div>
            )}
            {course.description && (
              <div className="col-span-2 sm:col-span-3">
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Description</dt>
                <dd className="mt-0.5 text-sm text-gray-800">{course.description}</dd>
              </div>
            )}
          </dl>
          <div className="flex items-center gap-3">
            <label className="text-xs font-medium uppercase tracking-wide text-gray-400">Status</label>
            <select
              className="rounded-md border border-gray-300 px-2 py-1 text-sm"
              value={course.status}
              disabled={statusSaving}
              onChange={(e) => void handleStatusChange(e.target.value)}
            >
              {COURSE_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {statusSaving && <span className="text-xs text-gray-400">Saving…</span>}
          </div>
        </Section>

        {/* Chapters & Lessons */}
        <Section title={`Chapters (${liveChapters.length})`}>
          {chaptersFetch.loading && !liveChapters.length ? (
            <p className="text-sm text-gray-400">Loading chapters…</p>
          ) : liveChapters.length === 0 ? (
            <p className="text-sm text-gray-500">No chapters yet.</p>
          ) : (
            <div className="space-y-3">
              {liveChapters.map((chapter, i) => (
                <ChapterSection
                  key={chapter.id}
                  chapter={chapter}
                  courseId={courseId}
                  chapterIndex={i}
                  totalChapters={liveChapters.length}
                  onChapterMoveUp={() => handleChapterMove(i, 'up')}
                  onChapterMoveDown={() => handleChapterMove(i, 'down')}
                />
              ))}
            </div>
          )}
        </Section>

        {/* Todos */}
        <TodoPanel
          title={course.title}
          todos={todos.data ?? []}
          isLoading={todos.loading}
          error={todos.error}
          onCreate={async (t) => { await coursesClient.todos.create(courseId, t); todos.reload(); }}
          onToggle={async (todoId, done) => { await coursesClient.todos.update(todoId, { is_completed: done }); todos.reload(); }}
          onDelete={async (todoId) => { await coursesClient.todos.delete(todoId); todos.reload(); }}
        />

        {/* Audit */}
        <Section title="Audit History">
          <AuditPanel courseId={courseId} />
        </Section>
      </div>
    </DetailShell>
  );
}

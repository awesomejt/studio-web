import { Link } from 'react-router-dom';
import { StatusBadge } from '@studio/ui-core';
import { useFetch } from '../../hooks/useFetch';
import { coursesApi, type Course, type CourseProgress } from '../../api/courses';
import { courseStatusColor } from '../../lib/courseStatus';

function ProgressBadge({ courseId }: { courseId: number }) {
  const { data } = useFetch<CourseProgress>(() => coursesApi.progress(courseId));
  if (!data) return <span className="text-gray-300">—</span>;

  const pct = Math.round(data.percent);
  const color =
    pct >= 100 ? 'bg-green-100 text-green-700' :
    pct >= 50  ? 'bg-blue-100 text-blue-700' :
                 'bg-gray-100 text-gray-600';

  return (
    <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium ${color}`}>
      {pct}%
      <span className="text-[10px] font-normal opacity-70">
        ({data.completed_lessons}/{data.total_lessons})
      </span>
    </span>
  );
}

function CourseRow({ course }: { course: Course }) {
  return (
    <tr className="hover:bg-gray-50">
      <td className="py-3 px-4">
        <Link to={`/courses/${course.id}`} className="font-medium text-blue-700 hover:underline">
          {course.title}
        </Link>
        {course.abbreviation && (
          <span className="ml-2 text-xs text-gray-400 font-mono">{course.abbreviation}</span>
        )}
      </td>
      <td className="py-3 px-4">
        <StatusBadge status={course.status} colorClass={courseStatusColor(course.status)} />
      </td>
      <td className="py-3 px-4 text-sm text-gray-500">{course.category ?? '—'}</td>
      <td className="py-3 px-4 text-sm text-gray-500">{course.target_platform ?? '—'}</td>
      <td className="py-3 px-4">
        <ProgressBadge courseId={course.id} />
      </td>
    </tr>
  );
}

export function CourseList() {
  const { data: courses, loading, error } = useFetch(() => coursesApi.list());
  const list = courses ?? [];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold text-gray-800">Courses</h1>
        <span className="text-sm text-gray-400">
          {loading ? 'Loading…' : `${list.length} course${list.length !== 1 ? 's' : ''}`}
        </span>
      </div>

      {error && (
        <div className="rounded-md border border-red-100 bg-red-50 p-4 text-sm text-red-700 mb-4">
          {error.message}
        </div>
      )}

      {!loading && !error && list.length === 0 && (
        <p className="text-sm text-gray-500">No courses yet.</p>
      )}

      {list.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="py-2 px-4">Title</th>
                <th className="py-2 px-4">Status</th>
                <th className="py-2 px-4">Category</th>
                <th className="py-2 px-4">Platform</th>
                <th className="py-2 px-4">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {list.map((c) => <CourseRow key={c.id} course={c} />)}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

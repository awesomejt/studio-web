export const COURSE_STATUSES = [
  'planning', 'development', 'review', 'published', 'archived',
] as const;

export type CourseStatus = (typeof COURSE_STATUSES)[number];

export const COURSE_STATUS_COLORS: Record<CourseStatus, string> = {
  planning:    'bg-gray-100 text-gray-600',
  development: 'bg-blue-100 text-blue-700',
  review:      'bg-yellow-100 text-yellow-700',
  published:   'bg-green-100 text-green-700',
  archived:    'bg-gray-100 text-gray-400',
};

export function courseStatusColor(status: string): string {
  return COURSE_STATUS_COLORS[status as CourseStatus] ?? 'bg-gray-100 text-gray-600';
}

export const LESSON_STATUSES = [
  'planning', 'scripting', 'recording', 'editing',
  'publishing', 'captioning', 'published', 'archived',
] as const;

export type LessonStatus = (typeof LESSON_STATUSES)[number];

export const LESSON_STATUS_COLORS: Record<LessonStatus, string> = {
  planning:   'bg-gray-100 text-gray-600',
  scripting:  'bg-yellow-100 text-yellow-700',
  recording:  'bg-orange-100 text-orange-700',
  editing:    'bg-blue-100 text-blue-700',
  publishing: 'bg-purple-100 text-purple-700',
  captioning: 'bg-indigo-100 text-indigo-700',
  published:  'bg-green-100 text-green-700',
  archived:   'bg-gray-100 text-gray-400',
};

export function lessonStatusColor(status: string): string {
  return LESSON_STATUS_COLORS[status as LessonStatus] ?? 'bg-gray-100 text-gray-600';
}

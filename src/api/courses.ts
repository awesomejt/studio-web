import { coursesClient } from './services';

export interface LessonAsset {
  asset_type: string;
  progress: string;
  notes?: string;
  updated_at?: string;
}

export interface Lesson {
  id: number;
  chapter_id: number;
  title: string;
  short_name?: string;
  slug: string;
  lesson_type: string;
  status: string;
  instructors?: Record<string, unknown>;
  duration_seconds?: number;
  position: number;
  path?: string;
  assets?: LessonAsset[];
  created_at?: string;
  updated_at?: string;
}

export interface Chapter {
  id: number;
  course_id: number;
  title: string;
  slug: string;
  position: number;
  path?: string;
  lessons?: Lesson[];
  created_at?: string;
  updated_at?: string;
}

export interface Course {
  id: number;
  organization_id: number;
  title: string;
  abbreviation: string;
  slug: string;
  description?: string;
  category?: string;
  target_platform?: string;
  status: string;
  instructors?: Record<string, unknown>;
  relative_path?: string;
  extra?: Record<string, unknown>;
  chapters?: Chapter[];
  created_at?: string;
  updated_at?: string;
}

export interface CourseProgress {
  course_id: number;
  total_lessons: number;
  completed_lessons: number;
  percent: number;
  by_status: Record<string, number>;
}

const api = coursesClient.fetch;

export const coursesApi = {
  list: () => api<Course[]>('/courses/'),
  get: (id: number) => api<Course>(`/courses/${id}`),
  create: (body: Partial<Course>) =>
    api<Course>('/courses/', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: number, body: Partial<Course>) =>
    api<Course>(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  archive: (id: number) =>
    api<Course>(`/courses/${id}/archive`, { method: 'POST' }),
  delete: (id: number) =>
    api<void>(`/courses/${id}`, { method: 'DELETE' }),
  progress: (id: number) => api<CourseProgress>(`/courses/${id}/progress`),
  chapters: (id: number) => api<Chapter[]>(`/courses/${id}/chapters`),
  lessons: (chapterId: number) => api<Lesson[]>(`/chapters/${chapterId}/lessons`),
  updateLesson: (lessonId: number, body: Partial<Lesson>) =>
    api<Lesson>(`/lessons/${lessonId}`, { method: 'PUT', body: JSON.stringify(body) }),
};

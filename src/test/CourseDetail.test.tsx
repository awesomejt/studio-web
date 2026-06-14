import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { CourseDetail } from '../pages/courses/CourseDetail';
import * as coursesApiModule from '../api/courses';
import * as servicesModule from '../api/services';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const MOCK_COURSE: coursesApiModule.Course = {
  id: 1,
  organization_id: 1,
  title: 'Git Going Fast',
  abbreviation: 'GGF',
  slug: 'git-going-fast',
  status: 'development',
  category: 'DevTools',
  target_platform: 'udemy',
};

const MOCK_CHAPTER: coursesApiModule.Chapter = {
  id: 10,
  course_id: 1,
  title: 'Introduction',
  slug: 'introduction',
  position: 1,
};

function renderDetail(id = '1') {
  return render(
    <MemoryRouter initialEntries={[`/courses/${id}`]}>
      <Routes>
        <Route path="/courses/:id" element={<CourseDetail />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CourseDetail', () => {
  beforeEach(() => {
    vi.spyOn(coursesApiModule.coursesApi, 'get').mockResolvedValue(MOCK_COURSE);
    vi.spyOn(coursesApiModule.coursesApi, 'chapters').mockResolvedValue([MOCK_CHAPTER]);
    vi.spyOn(coursesApiModule.coursesApi, 'lessons').mockResolvedValue([]);
    vi.spyOn(servicesModule.coursesClient.todos, 'list').mockResolvedValue([]);
    vi.spyOn(servicesModule.coursesClient.audit, 'list').mockResolvedValue([]);
  });

  it('renders course title when loaded', async () => {
    renderDetail();
    expect(await screen.findByText('Git Going Fast')).toBeTruthy();
  });

  it('renders abbreviation', async () => {
    renderDetail();
    expect(await screen.findByText('GGF')).toBeTruthy();
  });

  it('renders status badge', async () => {
    renderDetail();
    // 'development' appears in both the StatusBadge and the <option>; use findAllByText
    const matches = await screen.findAllByText('development');
    expect(matches.length).toBeGreaterThan(0);
  });

  it('renders chapter title', async () => {
    renderDetail();
    expect(await screen.findByText('Introduction')).toBeTruthy();
  });

  it('renders category and platform', async () => {
    renderDetail();
    expect(await screen.findByText('DevTools')).toBeTruthy();
    expect(await screen.findByText('udemy')).toBeTruthy();
  });

  it('shows error state when get() rejects', async () => {
    vi.spyOn(coursesApiModule.coursesApi, 'get').mockRejectedValue(new Error('Not found'));
    renderDetail();
    expect(await screen.findByText('Error loading course')).toBeTruthy();
  });

  it('renders "No chapters yet." when chapters list is empty', async () => {
    vi.spyOn(coursesApiModule.coursesApi, 'chapters').mockResolvedValue([]);
    renderDetail();
    expect(await screen.findByText('No chapters yet.')).toBeTruthy();
  });

  it('renders status select with current status', async () => {
    renderDetail();
    await screen.findByText('Git Going Fast');
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('development');
  });
});

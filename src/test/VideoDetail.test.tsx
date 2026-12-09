import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { VideoDetail } from '../pages/videos/VideoDetail';
import * as videosApiModule from '../api/videos';
import * as servicesModule from '../api/services';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const MOCK_VIDEO: videosApiModule.Video = {
  id: 42,
  organization_id: 1,
  title: 'Intro to Git Rebase',
  slug: 'intro-to-git-rebase',
  description: 'A quick guide to interactive rebase.',
  status: 'editing',
  target_platform: 'youtube',
  duration_seconds: 615,
  assets: [
    { asset_type: 'script', progress: 'done' },
    { asset_type: 'audio_recording', progress: 'in_progress' },
  ],
};

function renderDetail(id = '42') {
  return render(
    <MemoryRouter initialEntries={[`/videos/${id}`]}>
      <Routes>
        <Route path="/videos/:id" element={<VideoDetail />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('VideoDetail', () => {
  beforeEach(() => {
    vi.spyOn(videosApiModule.videosApi, 'get').mockResolvedValue(MOCK_VIDEO);
    vi.spyOn(videosApiModule.videosApi, 'update').mockResolvedValue(MOCK_VIDEO);
    vi.spyOn(servicesModule.videosClient.todos, 'list').mockResolvedValue([]);
    vi.spyOn(servicesModule.videosClient.audit, 'list').mockResolvedValue([]);
  });

  it('renders video title and description when loaded', async () => {
    renderDetail();
    expect(await screen.findByText('Intro to Git Rebase')).toBeTruthy();
    expect(screen.getByText('A quick guide to interactive rebase.')).toBeTruthy();
  });

  it('renders status badge and target platform', async () => {
    renderDetail();
    const matches = await screen.findAllByText('editing');
    expect(matches.length).toBeGreaterThan(0);
    expect(screen.getByText('youtube')).toBeTruthy();
  });

  it('shows error state when get() rejects', async () => {
    vi.spyOn(videosApiModule.videosApi, 'get').mockRejectedValue(new Error('Video missing'));
    renderDetail();
    expect(await screen.findByText('Error loading video')).toBeTruthy();
    expect(screen.getByText('Video missing')).toBeTruthy();
  });

  it('calls videosApi.update when status select changes', async () => {
    const updateSpy = vi.spyOn(videosApiModule.videosApi, 'update').mockResolvedValue({
      ...MOCK_VIDEO,
      status: 'published',
    });
    renderDetail();
    await screen.findByText('Intro to Git Rebase');
    const selects = screen.getAllByRole('combobox') as HTMLSelectElement[];
    const statusSelect = selects.find((s) => s.value === 'editing');
    expect(statusSelect).toBeTruthy();
    fireEvent.change(statusSelect!, { target: { value: 'published' } });
    expect(updateSpy).toHaveBeenCalledWith(42, { status: 'published' });
  });
});

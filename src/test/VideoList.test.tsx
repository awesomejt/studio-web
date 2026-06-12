import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { VideoList } from '../pages/videos/VideoList';
import * as videosApiModule from '../api/videos';
import type { Video } from '../api/videos';

const MOCK_VIDEO: Video = {
  id: 1, organization_id: 1, title: 'Intro to TypeScript', slug: 'intro-ts',
  status: 'published', target_platform: 'youtube', duration_seconds: 300,
};

function renderList() {
  return render(
    <MemoryRouter>
      <VideoList />
    </MemoryRouter>,
  );
}

describe('VideoList', () => {
  beforeEach(() => {
    vi.spyOn(videosApiModule.videosApi, 'list').mockResolvedValue([MOCK_VIDEO]);
  });

  it('renders filter controls', () => {
    renderList();
    expect(screen.getByPlaceholderText('Search…')).toBeTruthy();
    expect(screen.getByDisplayValue('All statuses')).toBeTruthy();
  });

  it('renders video title once loaded', async () => {
    renderList();
    expect(await screen.findByText('Intro to TypeScript')).toBeTruthy();
  });
});

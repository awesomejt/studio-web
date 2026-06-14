import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PlaylistDetail } from '../pages/playlists/PlaylistDetail';
import * as playlistsApiModule from '../api/playlists';
import * as videosApiModule from '../api/videos';
import * as servicesModule from '../api/services';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const MOCK_PLAYLIST: playlistsApiModule.Playlist = {
  id: 5,
  organization_id: 1,
  title: 'TypeScript Fundamentals',
  slug: 'ts-fundamentals',
  status: 'draft',
  visibility: 'public',
};

const MOCK_ITEM: playlistsApiModule.PlaylistItem = {
  id: 100,
  playlist_id: 5,
  position: 1,
  video_ref_id: 42,
  cached_title: 'Intro to Types',
  cached_status: 'published',
};

const MOCK_PLACEHOLDER: playlistsApiModule.PlaylistItem = {
  id: 101,
  playlist_id: 5,
  position: 2,
  cached_title: 'Coming Soon',
};

function renderDetail(id = '5') {
  return render(
    <MemoryRouter initialEntries={[`/playlists/${id}`]}>
      <Routes>
        <Route path="/playlists/:id" element={<PlaylistDetail />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('PlaylistDetail', () => {
  beforeEach(() => {
    vi.spyOn(playlistsApiModule.playlistsApi, 'get').mockResolvedValue(MOCK_PLAYLIST);
    vi.spyOn(playlistsApiModule.playlistsApi, 'items').mockResolvedValue([]);
    vi.spyOn(videosApiModule.videosApi, 'list').mockResolvedValue([]);
    vi.spyOn(servicesModule.playlistsClient.todos, 'list').mockResolvedValue([]);
  });

  it('renders playlist title when loaded', async () => {
    renderDetail();
    expect(await screen.findByText('TypeScript Fundamentals')).toBeTruthy();
  });

  it('renders status badge', async () => {
    renderDetail();
    expect(await screen.findByText('draft')).toBeTruthy();
  });

  it('renders visibility field', async () => {
    renderDetail();
    expect(await screen.findByText('public')).toBeTruthy();
  });

  it('shows "No items yet." when items are empty', async () => {
    renderDetail();
    expect(await screen.findByText('No items yet.')).toBeTruthy();
  });

  it('renders item title when items present', async () => {
    vi.spyOn(playlistsApiModule.playlistsApi, 'items').mockResolvedValue([MOCK_ITEM]);
    renderDetail();
    expect(await screen.findByText('Intro to Types')).toBeTruthy();
  });

  it('shows placeholder badge for items without video_ref_id', async () => {
    vi.spyOn(playlistsApiModule.playlistsApi, 'items').mockResolvedValue([MOCK_PLACEHOLDER]);
    renderDetail();
    expect(await screen.findByText('placeholder')).toBeTruthy();
  });

  it('shows error state when get() rejects', async () => {
    vi.spyOn(playlistsApiModule.playlistsApi, 'get').mockRejectedValue(new Error('Gone'));
    renderDetail();
    expect(await screen.findByText('Error loading playlist')).toBeTruthy();
  });

  it('renders Refresh snapshots button', async () => {
    renderDetail();
    expect(await screen.findByText('Refresh snapshots')).toBeTruthy();
  });

  it('renders Items (0) section header', async () => {
    renderDetail();
    expect(await screen.findByText('Items (0)')).toBeTruthy();
  });
});

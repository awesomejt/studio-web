import { createApiClient } from '@studio/ui-core';

let getOrg: () => string = () => 'default';

export function setOrgResolver(fn: () => string) {
  getOrg = fn;
}

function baseUrl(service: 'courses' | 'playlists' | 'videos'): string {
  const envKey = `VITE_${service.toUpperCase()}_API_URL` as
    | 'VITE_COURSES_API_URL'
    | 'VITE_PLAYLISTS_API_URL'
    | 'VITE_VIDEOS_API_URL';
  return import.meta.env[envKey] ?? `/api/${service}`;
}

export const coursesClient = createApiClient({
  baseUrl: baseUrl('courses'),
  getOrganization: () => getOrg(),
});

export const playlistsClient = createApiClient({
  baseUrl: baseUrl('playlists'),
  getOrganization: () => getOrg(),
});

export const videosClient = createApiClient({
  baseUrl: baseUrl('videos'),
  getOrganization: () => getOrg(),
});

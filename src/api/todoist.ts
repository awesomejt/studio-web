import { coursesClient, playlistsClient, videosClient } from './services';

export interface TodoistStatus {
  provider: string;
  organization: string;
  environment: string;
  connected: boolean;
  has_token: boolean;
  reachable: boolean;
  project_count: number;
  error?: string;
}

export interface TodoistSyncResult {
  created: number;
  updated: number;
  closed: number;
  errors?: string[];
}

type ServiceClient = typeof coursesClient;

function makeTodoistApi(client: ServiceClient) {
  return {
    status: (org: string, env?: string) => {
      const qs = new URLSearchParams({ organization: org });
      if (env) qs.set('environment', env);
      return client.fetch<TodoistStatus>(`/integrations/todoist/status?${qs.toString()}`);
    },
    connect: (org: string, env: string, apiToken?: string) =>
      client.fetch<Record<string, unknown>>('/integrations/todoist/connect', {
        method: 'POST',
        body: JSON.stringify({ organization: org, environment: env, api_token: apiToken }),
      }),
    disconnect: (org: string, env: string) =>
      client.fetch<Record<string, unknown>>('/integrations/todoist/disconnect', {
        method: 'POST',
        body: JSON.stringify({ organization: org, environment: env }),
      }),
    sync: (org: string, env: string, dryRun = false) =>
      client.fetch<TodoistSyncResult>('/integrations/todoist/sync', {
        method: 'POST',
        body: JSON.stringify({ organization: org, environment: env, dry_run: dryRun }),
      }),
    reconcile: (org: string, env: string, dryRun = false) =>
      client.fetch<TodoistSyncResult>('/integrations/todoist/reconcile', {
        method: 'POST',
        body: JSON.stringify({ organization: org, environment: env, dry_run: dryRun }),
      }),
  };
}

export const coursesTodoist = makeTodoistApi(coursesClient);
export const playlistsTodoist = makeTodoistApi(playlistsClient);
export const videosTodoist = makeTodoistApi(videosClient);

export type TodoistApi = ReturnType<typeof makeTodoistApi>;

export function todoistForService(service: 'courses' | 'playlists' | 'videos'): TodoistApi {
  return service === 'courses' ? coursesTodoist
    : service === 'playlists' ? playlistsTodoist
    : videosTodoist;
}

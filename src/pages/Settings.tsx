import { useState, useCallback } from 'react';
import { useOrg } from '../contexts/OrgContext';
import { useFetch, useFetchDeps } from '../hooks/useFetch';
import { coursesClient, playlistsClient, videosClient } from '../api/services';
import { todoistForService, type TodoistStatus, type TodoistSyncResult } from '../api/todoist';

type Service = 'videos' | 'playlists' | 'courses';

const SERVICE_LABELS: Record<Service, string> = {
  videos: 'Videos',
  playlists: 'Playlists',
  courses: 'Courses',
};

function clientForService(service: Service) {
  return service === 'videos' ? videosClient
    : service === 'playlists' ? playlistsClient
    : coursesClient;
}

// ── Settings section ──────────────────────────────────────────────────────────

function SettingsSection({ service }: { service: Service }) {
  const client = clientForService(service);
  const { data: settings, loading, error, reload } = useFetch(() => client.settings.list());
  const [editing, setEditing] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  const handleSave = async (key: string) => {
    setSaving((s) => ({ ...s, [key]: true }));
    try {
      let parsed: unknown;
      try { parsed = JSON.parse(editing[key]); } catch { parsed = editing[key]; }
      await client.settings.update(key, parsed);
      setEditing((e) => { const n = { ...e }; delete n[key]; return n; });
      reload();
    } finally {
      setSaving((s) => ({ ...s, [key]: false }));
    }
  };

  if (loading) return <p className="text-sm text-gray-400">Loading settings…</p>;
  if (error) return <p className="text-sm text-red-500">{error.message}</p>;
  if (!settings?.length) return <p className="text-sm text-gray-400">No settings configured.</p>;

  return (
    <dl className="divide-y divide-gray-100">
      {settings.map((s) => {
        const isEditing = s.key in editing;
        const displayVal = typeof s.value === 'string' ? s.value : JSON.stringify(s.value, null, 2);
        return (
          <div key={s.key} className="py-3 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-sm font-medium text-gray-700 font-mono">{s.key}</dt>
              {isEditing ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => void handleSave(s.key)}
                    disabled={saving[s.key]}
                    className="text-xs text-blue-600 hover:underline disabled:opacity-50"
                  >Save</button>
                  <button
                    onClick={() => setEditing((e) => { const n = { ...e }; delete n[s.key]; return n; })}
                    className="text-xs text-gray-400 hover:text-gray-600"
                  >Cancel</button>
                </div>
              ) : (
                <button
                  onClick={() => setEditing((e) => ({ ...e, [s.key]: displayVal }))}
                  className="text-xs text-gray-400 hover:text-gray-600"
                >Edit</button>
              )}
            </div>
            {s.description && (
              <p className="text-xs text-gray-400">{s.description}</p>
            )}
            {isEditing ? (
              <textarea
                className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm font-mono resize-y"
                rows={3}
                value={editing[s.key]}
                onChange={(e) => setEditing((prev) => ({ ...prev, [s.key]: e.target.value }))}
              />
            ) : (
              <dd className="text-sm font-mono text-gray-800 break-all whitespace-pre-wrap">{displayVal}</dd>
            )}
          </div>
        );
      })}
    </dl>
  );
}

// ── Todoist section ───────────────────────────────────────────────────────────

function TodoistSection({ service }: { service: Service }) {
  const { org } = useOrg();
  const [env, setEnv] = useState<'test' | 'prod'>('test');
  const [apiToken, setApiToken] = useState('');
  const [dryRun, setDryRun] = useState(true);
  const [working, setWorking] = useState(false);
  const [lastResult, setLastResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const todoist = todoistForService(service);
  const {
    data: status,
    loading,
    error: statusError,
  } = useFetchDeps<TodoistStatus>(() => todoist.status(org, env), [org, env, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const run = useCallback(
    async (action: () => Promise<unknown>, label: string) => {
      setWorking(true);
      setLastResult(null);
      try {
        const result = await action();
        const r = result as Partial<TodoistSyncResult> | null;
        if (r && typeof r === 'object' && 'created' in r) {
          setLastResult({
            ok: true,
            text: `${label}: ${r.created ?? 0} created, ${r.updated ?? 0} updated, ${r.closed ?? 0} closed`,
          });
        } else {
          setLastResult({ ok: true, text: `${label} complete.` });
        }
        reload();
      } catch (err) {
        setLastResult({
          ok: false,
          text: `Error: ${err instanceof Error ? err.message : String(err)}`,
        });
      } finally {
        setWorking(false);
      }
    },
    [reload],
  );

  return (
    <div className="space-y-5">
      {/* Environment toggle */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium uppercase tracking-wide text-gray-400">Env</span>
        <div className="flex rounded-md border border-gray-200 overflow-hidden">
          {(['test', 'prod'] as const).map((e) => (
            <button
              key={e}
              onClick={() => setEnv(e)}
              className={`px-4 py-1.5 text-xs font-medium transition-colors ${
                env === e
                  ? 'bg-gray-800 text-white'
                  : 'bg-white text-gray-500 hover:bg-gray-50'
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      {/* Status */}
      {loading ? (
        <div className="h-12 rounded-lg bg-gray-100 animate-pulse" />
      ) : statusError ? (
        <p className="text-sm text-amber-600">
          Status unavailable — service may be unreachable.
        </p>
      ) : status ? (
        <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="flex items-center gap-1.5 font-medium text-gray-800">
            <span className={`h-2 w-2 rounded-full ${status.connected && status.reachable ? 'bg-green-500' : status.connected ? 'bg-yellow-400' : 'bg-gray-300'}`} />
            {status.connected ? (status.reachable ? 'Connected' : 'Connected (unreachable)') : 'Not connected'}
          </span>
          {status.project_count > 0 && (
            <span className="text-gray-500">
              {status.project_count} project{status.project_count !== 1 ? 's' : ''} mapped
            </span>
          )}
          {!status.has_token && (
            <span className="text-amber-600 text-xs">No token set</span>
          )}
          {status.error && (
            <span className="text-red-500 text-xs w-full">{status.error}</span>
          )}
        </div>
      ) : null}

      {/* Connect form */}
      {!status?.connected && (
        <div className="flex gap-2">
          <input
            type="password"
            className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm font-mono"
            placeholder="API token (leave blank if set via env)"
            value={apiToken}
            onChange={(e) => setApiToken(e.target.value)}
          />
          <button
            onClick={() => void run(
              () => todoist.connect(org, env, apiToken.trim() || undefined),
              'Connect',
            )}
            disabled={working}
            className="rounded-md bg-blue-600 text-white px-4 py-1.5 text-sm disabled:opacity-50 hover:bg-blue-700 shrink-0"
          >
            {working ? '…' : 'Connect'}
          </button>
        </div>
      )}

      {/* Actions for connected state */}
      {status?.connected && (
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dryRun}
              onChange={(e) => setDryRun(e.target.checked)}
              className="rounded"
            />
            Dry run
          </label>
          <button
            onClick={() => void run(() => todoist.sync(org, env, dryRun), 'Sync')}
            disabled={working}
            className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            {working ? '…' : 'Sync'}
          </button>
          <button
            onClick={() => void run(() => todoist.reconcile(org, env, dryRun), 'Reconcile')}
            disabled={working}
            className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            {working ? '…' : 'Reconcile'}
          </button>
          <button
            onClick={() => void run(() => todoist.disconnect(org, env), 'Disconnect')}
            disabled={working}
            className="rounded-md border border-red-100 text-red-500 px-3 py-1.5 text-sm hover:bg-red-50 disabled:opacity-50 ml-auto"
          >
            Disconnect
          </button>
        </div>
      )}

      {/* Last action result */}
      {lastResult && (
        <p className={`text-xs rounded px-3 py-1.5 ${
          lastResult.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
        }`}>
          {lastResult.text}
        </p>
      )}
    </div>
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

// ── Per-service panel ─────────────────────────────────────────────────────────

function ServicePanel({ service }: { service: Service }) {
  return (
    <div className="space-y-5">
      <Section title="App Settings">
        <SettingsSection service={service} />
      </Section>
      <Section title="Todoist Integration">
        <TodoistSection service={service} />
      </Section>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export function Settings() {
  const [active, setActive] = useState<Service>('videos');

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-800 mb-6">Settings</h1>

      <div className="flex gap-1 rounded-lg bg-gray-100 p-1 w-fit mb-6">
        {(Object.keys(SERVICE_LABELS) as Service[]).map((s) => (
          <button
            key={s}
            onClick={() => setActive(s)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              active === s
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {SERVICE_LABELS[s]}
          </button>
        ))}
      </div>

      <ServicePanel key={active} service={active} />
    </div>
  );
}

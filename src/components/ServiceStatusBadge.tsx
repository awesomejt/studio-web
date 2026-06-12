import { useEffect, useState } from 'react';

type Status = 'up' | 'down' | 'checking';

function probe(baseUrl: string, getOrg: () => string): Promise<boolean> {
  return fetch(`${baseUrl}/healthz`, {
    headers: { 'X-Organization': getOrg() },
    signal: AbortSignal.timeout(3000),
  })
    .then((r) => r.ok)
    .catch(() => false);
}

interface Props {
  label: string;
  baseUrl: string;
  getOrg: () => string;
}

export function ServiceStatusBadge({ label, baseUrl, getOrg }: Props) {
  const [status, setStatus] = useState<Status>('checking');

  useEffect(() => {
    let active = true;
    probe(baseUrl, getOrg).then((ok) => {
      if (active) setStatus(ok ? 'up' : 'down');
    });
    return () => { active = false; };
  }, [baseUrl, getOrg]);

  const dot =
    status === 'up' ? 'bg-green-500' :
    status === 'down' ? 'bg-red-500' :
    'bg-yellow-400 animate-pulse';

  return (
    <span className="flex items-center gap-1.5 text-xs text-gray-500">
      <span className={`inline-block w-2 h-2 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

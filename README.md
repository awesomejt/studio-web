# studio-web

The unified **Creator Studio web console**: one React app covering courses, playlists,
and videos — dashboards, detail/tracking views, todos, and settings.

Like [studio-cli](../studio-cli/), this is a *client* spanning all domains: it talks to
the three APIs through their published contracts and shares components/types via
`@studio/ui-core`. One web app (instead of three) keeps the React surface small for a
solo developer and matches how the work is actually done — one person moving between
courses, playlists, and videos in one session.

| | |
|---|---|
| Status | planned — built after the three APIs stabilize |
| Stack | TypeScript, React, Vite, Tailwind, Node 24 LTS |
| Dev port | 5173 (Vite, proxying `/api/{courses,playlists,videos}` → :5001/:5002/:5003) |
| Depends on | App API contracts; [studio-shared](../studio-shared/) → `@studio/ui-core` |

## Documents

* [REQUIREMENTS.md](REQUIREMENTS.md) — pages and capabilities
* [TECH-SPEC.md](TECH-SPEC.md) — layout, routing, API access, testing
* [AGENTS.md](AGENTS.md) — workflow instructions for coding agents
* [TODO.md](TODO.md) — phased backlog
* [MEMORY.md](MEMORY.md) — seeded decisions and context
* [project.yaml](project.yaml) — machine-readable project metadata

## Deployment

`k8s/base` contains the app-owned Kubernetes base consumed by `studio-deploy`. The web
image serves static assets through nginx on port 80 and expects deploy ingress to route
browser `/api/{courses,playlists,videos}` traffic to the API services.

Validate the base with:

```bash
kubectl kustomize k8s/base
```

## Origin

Successor to the monorepo's `web-client`. Page structure (Dashboard, Courses/Detail,
Playlists/Detail, Videos/Detail, Settings) carries over conceptually; implementations are
rewritten against the typed per-domain APIs (the old pages were bound to the
`ContentItem` union). The shared lib files moved to `@studio/ui-core`.

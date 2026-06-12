# studio-web — Technical Specification

## Stack

TypeScript · React 18+ · Vite · Tailwind · Node 24 LTS · `@studio/ui-core` (git-tag pin).

## Repository layout

```
studio-web/
  src/
    main.tsx  App.tsx            # shell, router, org context
    api/
      services.ts                # base URLs per service (env), client instances from ui-core
      courses.ts  playlists.ts  videos.ts   # typed wrappers per contract
    pages/
      Dashboard.tsx
      courses/    CourseList.tsx CourseDetail.tsx LessonDetail.tsx
      playlists/  PlaylistList.tsx PlaylistDetail.tsx
      videos/     VideoList.tsx VideoDetail.tsx
      Settings.tsx
    components/                  # console-local components (nav, org switcher,
                                 # service-status badge); shared ones come from ui-core
    hooks/                       # useFetch-style data hooks per service
  index.html  vite.config.ts  tailwind.config.js  package.json
  Dockerfile                     # static build + nginx (pattern from monorepo web Dockerfile)
  k8s/base/                      # app-owned Kubernetes base, composed by studio-deploy
```

## API access

- Dev: Vite proxy `/api/courses → http://localhost:5001`, `/api/playlists → :5002`,
  `/api/videos → :5003` (single-origin, no CORS).
- Prod: same path layout on the ingress (see studio-deploy), base URLs overridable via
  `VITE_*_API_URL`.
- Organization: kept in localStorage + React context; injected as `X-Organization` by
  the ui-core client factory (replaces the old query-param plumbing in lib/api.ts).
- Each section catches its service's failures independently (error boundary per
  section) — the old app's all-or-nothing "API unreachable" UX is explicitly retired.

## Reuse from monorepo web-client

| Old | New |
|---|---|
| `lib/asset-progress.ts`, `todo-panel.tsx`, `detail-ui.tsx`, `duration.ts` | imported from `@studio/ui-core` |
| `lib/api.ts` error-normalization patterns | ui-core client factory |
| Page structure/UX of Courses/Playlists/Videos pages | conceptual carry-over; reimplemented on typed per-domain types (ContentItem union retired) |
| Tailwind config, Dockerfile, vite setup | copied as templates |

## Testing & CI

- Vitest + Testing Library for pages/components (API wrappers mocked).
- Contract fixtures vendored from app repos for wrapper tests.
- CI: typecheck, lint (eslint), test, build, image build.

## Kubernetes

The app-owned base is environment-neutral. `studio-deploy` owns namespaces, ingress, API
routing, and environment overlays, then references this base by immutable release tag.
The base exposes a ClusterIP Service on port 80 and uses `/` readiness and liveness
probes because the static nginx image has no separate health endpoint.

## Configuration

`VITE_COURSES_API_URL`, `VITE_PLAYLISTS_API_URL`, `VITE_VIDEOS_API_URL` (default to
`/api/{service}` relative paths), `VITE_DEFAULT_ORGANIZATION`.

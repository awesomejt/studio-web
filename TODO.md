# studio-web — TODO

> Starts after the three APIs stabilize (gate: studio-videos + studio-playlists Phase 2
> complete, studio-courses Phase 1 underway) and `ui-core-v0.1.0` is tagged.

## Phase 0 — Bootstrap
- [x] Vite + React + TS + Tailwind scaffold; eslint/typecheck/vitest CI; Dockerfile (static + nginx)
- [x] `@studio/ui-core` local path pin; Vite dev proxy `/api/{service}` for the three APIs
- [x] App shell: nav, org switcher (localStorage + context), per-service status badges
- [x] `src/api/services.ts` + typed wrappers (videos.ts, playlists.ts, courses.ts) using openapi contracts

## Phase 1 — Videos section (first vertical slice)
- [x] VideoList with filters (status, platform, q); useFetch/useFetchDeps hooks; videoStatus lib
- [x] VideoDetail: inline status selector, AssetProgress (editable), TodoPanel, audit history
- [x] ErrorBoundary per section; 4 vitest tests pass

## Phase 2 — Playlists section
- [x] PlaylistList; PlaylistDetail: ordered items, link/placeholder state, staleness indicator, up/down reorder, add item (video search or placeholder)
- [x] Refresh-snapshots (POST refresh-items) with per-item status badges; playlist todos via TodoPanel

## Phase 3 — Courses section
- [x] CourseList with roll-up %; CourseDetail tree (chapters/lessons, reorder)
- [x] LessonDetail: status, asset grid, instructors
- [x] Course todos + audit panels

## Phase 4 — Dashboard, settings, prod
- [x] Dashboard cross-domain summary
- [x] Settings pages per service + Todoist status/manual sync
- [x] App-owned k8s base (Deployment + Service, `/` probes, static nginx)
- [x] Register k8s base in studio-deploy test/prod overlays — vendored at studio-web-v0.1.0 (see studio-deploy k8s/apps/); verify ingress end-to-end once cluster provisioned
- [ ] Playwright smoke (stretch)

## Review follow-ups (2026-06-12, see ../REPORT.md)
- [~] Tests for CourseDetail / PlaylistDetail / VideoDetail pages — CourseDetail + PlaylistDetail done 2026-06-14 (21 tests total); **VideoDetail still untested**
- [ ] UI for Todoist mapping endpoints (map-projects / map-structure / map-video-tasks)
- [ ] Pagination-ready list pages once APIs grow limit/offset

## Review follow-ups (2026-07-12, see ../REPORT.md)
- [ ] Add lint+test CI workflow (.github/workflows/ci.yaml running eslint, tsc --noEmit, vitest) — repo has release.yaml only
- [ ] VideoDetail render tests (remaining slice of June T3)
- [ ] Content calendar / kanban-by-status view once APIs grow target_publish_at (REPORT.md §3.2) — Dashboard already aggregates cross-domain

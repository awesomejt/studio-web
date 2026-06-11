# studio-web — TODO

> Starts after the three APIs stabilize (gate: studio-videos + studio-playlists Phase 2
> complete, studio-courses Phase 1 underway) and `ui-core-v0.1.0` is tagged.

## Phase 0 — Bootstrap
- [ ] Vite + React + TS + Tailwind scaffold; eslint/typecheck/vitest CI; Dockerfile (static + nginx)
- [ ] `@studio/ui-core` pin; dev proxy for the three APIs
- [ ] App shell: nav, org switcher (localStorage + context), per-service status badges
- [ ] `src/api/services.ts` + typed wrappers + vendored contract fixtures

## Phase 1 — Videos section (first vertical slice)
- [ ] VideoList with filters; VideoDetail: lifecycle, asset grid (ui-core AssetProgress), todos (ui-core TodoPanel), audit panel
- [ ] Per-section error boundary pattern established here

## Phase 2 — Playlists section
- [ ] PlaylistList; PlaylistDetail: ordered items, link state + snapshot staleness, reorder UX, add linked (video search) / placeholder
- [ ] Refresh-snapshots action with per-item report rendering

## Phase 3 — Courses section
- [ ] CourseList with roll-up %; CourseDetail tree (chapters/lessons, reorder)
- [ ] LessonDetail: status, asset grid, instructors
- [ ] Course todos + audit panels

## Phase 4 — Dashboard, settings, prod
- [ ] Dashboard cross-domain summary
- [ ] Settings pages per service + Todoist status/manual sync
- [ ] k8s manifests; register in studio-deploy; ingress path config verified
- [ ] Playwright smoke (stretch)

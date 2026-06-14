# Changelog

## Unreleased

_(no changes since v0.1.0)_

## v0.1.0

- Phase 0: Vite + React 19 + TypeScript + Tailwind scaffold; `@studio/ui-core` local pin; dev proxy for `/api/{service}`; `OrgContext` + `OrgSwitcher`; typed API wrappers.
- Phase 1: `VideoList` (status/platform/q filters), `VideoDetail` (status selector, `AssetProgress`, `TodoPanel`, audit log).
- Phase 2: `PlaylistList` + `PlaylistDetail` (ordered items, reorder, staleness indicator, add linked/placeholder, refresh-snapshots, todos).
- Phase 3: `CourseList` (per-row progress badge), `CourseDetail` (chapter/lesson tree with optimistic reorder, status, todos, audit), `LessonDetail` (status, assets, instructors, todos, audit).
- Phase 4: Dashboard stat cards with status breakdown bars; Settings page (per-service tabs, inline JSON editing, Todoist connection/sync/reconcile controls); umbrella `compose.yaml` with nginx web on `:5173`.

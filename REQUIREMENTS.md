# studio-web — Requirements

## Purpose

One browser console for tracking production across courses, playlists, and videos:
see status at a glance, update progress/todos quickly, manage settings.

## Functional requirements

### Shell
- Top-level navigation: Dashboard · Courses · Playlists · Videos · Settings.
- Organization switcher (persisted locally; sent on every request).
- Per-service availability indicators — one API being down degrades only its section.

### Dashboard
- Cross-domain summary: in-flight courses with roll-up %, playlists by status, videos by
  lifecycle stage, recent audit activity per service, open todo counts.

### Courses section
- Course list (status, platform, progress %); course detail with chapter/lesson tree.
- Lesson detail: status transitions, asset-progress grid (shared AssetProgress
  component), instructors, duration.
- Drag-or-buttons reorder for chapters/lessons (atomic order endpoints).
- Course-level todos (shared TodoPanel); progress roll-up view.

### Playlists section
- Playlist list; playlist detail with ordered items: link state (linked/placeholder),
  cached snapshot + staleness, reorder, add item (search videos via videos API or
  placeholder by title).
- "Refresh snapshots" action with per-item result display.
- Playlist todos.

### Videos section
- Video list with filters (status, tag, platform); video detail: lifecycle transitions,
  asset grid, YouTube fields, path display; video todos.

### Settings
- Per-service settings pages (org defaults: instructor, lesson type, platform).
- Todoist status per service (read + manual sync trigger).

### Audit
- Per-entity history panel on detail pages (from each service's `/audit`).

## Non-functional
- All types/components shared with the family come from `@studio/ui-core` — no local
  duplication of vocabulary.
- Keep React patterns simple (operator is a React novice): function components, fetch
  hooks, no heavy state library until pain is demonstrated.
- Vite dev proxy → three local APIs; production build served as static assets behind
  ingress paths `/api/{service}` (configured base URLs).
- Vitest + Testing Library for components; Playwright smoke later (stretch).

## Out of scope
- Mobile native (Todoist mobile covers on-the-go per the original spec).
- File management/upload (paths are CLI territory).
- Auth (homelab; ingress-level protection — revisit if exposed publicly).

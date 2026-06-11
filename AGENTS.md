# AGENTS.md — studio-web

Instructions for coding agents working in this repository.

## What this repo is

The unified React console for Creator Studio. A *client* over three APIs. See
`MEMORY.md` for decisions, `TECH-SPEC.md` for layout, `TODO.md` for backlog.

## Boundaries (do not violate)

- Shared vocabulary/types/components come from `@studio/ui-core` — never redefine an
  enum, status list, or the TodoPanel/AssetProgress components locally. Gaps are fixed
  in studio-shared first, then the pin is bumped here.
- API access goes through `src/api/*` typed wrappers only; no raw `fetch` in pages.
- Sections must fail independently — never let one unreachable service blank the app.
- No business logic: ordering rules, roll-ups, validation all live server-side. The UI
  displays and submits.

## The operator is a React novice — keep it boring

Function components, plain hooks, fetch wrappers. No Redux/MobX/react-query/SSR unless a
MEMORY.md decision says otherwise. Prefer more small components over clever ones.

## Commands

```bash
npm ci
npm run dev          # :5173, proxies /api/* to localhost:5001/5002/5003
npm test             # vitest
npm run lint && npm run typecheck && npm run build
docker build .       # static + nginx image
```

## Hard rules

1. Every page handles loading / error / empty states (per-section error boundaries).
2. Org context is injected by the ui-core client — pages never handle org plumbing.
3. New pages/components ship with vitest coverage in the same PR.
4. Contract changes from app repos arrive by refreshing vendored fixtures + bumping
   ui-core pin — never by hand-editing local types.
5. Tailwind for styling; no new CSS frameworks.

## Session workflow

- Start: read `MEMORY.md` and `TODO.md`. End: update both; dated decisions with why.
- Commits: imperative subject, body explains why. CHANGELOG for user-visible changes.

## Definition of done

Typecheck + lint + tests + build green, states (loading/error/empty) verified,
TODO/MEMORY/CHANGELOG updated.

# MEMORY — studio-web

Durable context for agents and future sessions. Append decisions with dates; read at
session start (per AGENTS.md).

## Identity

- Unified web console for Creator Studio (courses + playlists + videos). Client over
  three APIs; shares vocabulary/components via `@studio/ui-core`.
- Born 2026-06-11 from the `course-management` monorepo refactor; successor to its
  `web-client`.

## Decisions

- **2026-06-11 — One console, not three web apps.** Mirrors the unified-CLI decision:
  clients are horizontal, services are vertical. Keeps the React surface small for a
  solo dev who is a React novice; sections degrade independently so it doesn't become a
  distributed-failure monolith. (Refactor RECOMMENDATIONS.md §2 rationale applies.)
- **2026-06-11 — Boring React.** Function components + hooks + fetch wrappers; no state
  library/SSR until pain is demonstrated and recorded here.
- **2026-06-11 — Org plumbing lives in the ui-core client** (X-Organization header),
  not in pages — retires the old localStorage-and-query-param pattern in lib/api.ts.
- **2026-06-11 — Per-section error boundaries** — explicit reversal of the old
  all-or-nothing "API unreachable" UX.
- **2026-06-11 — ContentItem union type retired.** Pages bind to per-domain types from
  ui-core; nothing may reintroduce a cross-domain union.

## Operator context

- Solo developer (Jason): TypeScript intermediate, React novice (HTML/JS advanced but
  rusty). Optimize for readability over cleverness; small PRs.

## Implementation state

- **2026-06-12 — App-owned Kubernetes base added.** `k8s/base` now defines the
  `studio-web` Deployment and ClusterIP Service for studio-deploy to compose by release
  tag. The Deployment uses the image location `ghcr.io/awesomejt/studio-web:0.1.0`,
  serves static assets through nginx on port 80, and uses `/` readiness/liveness probes
  per the deploy port/probe pattern. Deploy overlay registration and ingress verification
  remain pending until a release tag exists to pin.

## Gotchas / open questions

- Build order: blocked on `ui-core-v0.1.0`; don't start pages by copying old monorepo
  pages — they're bound to the retired union type.
- Ingress path layout (`/api/{service}`) must match studio-deploy's routes — coordinate
  when Phase 4 starts.
- Old web-client had partial UX for AddContent — re-evaluate whether a cross-domain
  "add" page is wanted or per-section add flows suffice (lean: per-section).
- The k8s base is buildable on its own, but deploy overlays should not reference it from
  a floating branch. Add the remote kustomize ref only after `studio-web-v...` is tagged
  and pushed.

# Project memory

## Product intent & audience

- Mass payments demo app (routes: `/mass-payments`, `/payment-history`, `/settings`) targeting users handling bulk payment batches.
- Scope: demo/simulation only — CSV upload & validation, batch review, maker-checker approval workflow, simulated execution, results display. No real payment or compliance integrations.

## Brand personality & voice

- Not yet inferred.

## Visual design & UX direction

- Existing UI and styling must be preserved as-is; no redesign.
- All interactions are client-side; users expect standard SPA behaviors (deep links, refresh on any route).

## Decisions, constraints & rationale

- Framework: Vite + React with TanStack Start; original preset built a Nitro server bundle (Cloudflare Worker target).
- Verified app defines server middleware but calls no server functions — all features run client-side, so static build is safe.
- Switched to pure client build via `nitro: false` in the shared preset config; no app code or business logic changed.
- Enabled TanStack Start SPA mode (`tanstackStart.spa.enabled`) to prerender a single app shell.
- TanStack's SPA shell defaults to `_shell.html` in a nested dir; build script now renames/copies it to `index.html` at output root.
- Added `public/_redirects` with `/* /index.html 200` for SPA deep links/refresh (Bolt hosting convention; real files still take precedence).
- Build script removes leftover unused `dist/server` output so the publish folder is purely static.
- Production build verified: 21 existing tests pass; features unchanged.
- **Exact output directory: `dist`** (contains `index.html`, `assets/`, `favicon.ico`, `robots.txt`, `_redirects`) — Bolt publisher target.

## Open questions & assumptions

- Assumes Bolt hosting supports the `_redirects` convention for SPA fallback.
- Assumes no future need for server functions; if server features are added, static SPA mode would break them.
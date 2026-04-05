# Agent Guide

## Product

WhoLeft is a local-first Instagram unfollow tracker.

- Do not collect Instagram credentials.
- Do not require Instagram export ZIP upload in the user-facing product.
- Do not upload raw follower/following graphs to a server.
- The extension only supports user-invoked scans on the user's own `instagram.com` profile page.

## Workspace Layout

- `apps/site`: Next.js landing site, FAQ, privacy, support, changelog
- `apps/extension`: WXT-based Chromium extension
- `packages/shared-types`: shared runtime and storage types
- `packages/core`: diff engine, snapshot helpers, CSV export, storage schema
- `packages/instagram-parser`: DOM parsing helpers and legacy export parser kept for regression tests

## Key Runtime Flow

1. The user logs into `instagram.com` directly.
2. The extension popup checks the active tab environment.
3. The background worker starts a scan and injects the collector into the current tab.
4. The collector reads followers/following modals locally and reports progress back through runtime messages.
5. The background worker compares the new snapshot with the previous one and stores results in `chrome.storage.local`.
6. Popup and options pages read the latest state and render summaries/results.

## Important Constraints

- Keep permissions narrow: `activeTab`, `scripting`, `storage`.
- Fail closed when Instagram DOM parsing is uncertain.
- Do not add remote analytics or error reporting by default.
- Keep all analysis local unless product requirements explicitly change.
- Username-based comparison is acceptable when no stable account ID is available, but keep the false-positive risk documented.
- Do not reintroduce the old JSON upload flow as a primary UX.

## Commands

```bash
npm run dev:site
npm run dev:extension
npm run typecheck
npm run test
npm run build
```

## Testing Expectations

- `packages/core`: unit tests for comparison, snapshot trimming, CSV export
- `packages/instagram-parser`: fixture-based parser tests
- `apps/extension`: UI smoke tests for popup/options state rendering

## Build Notes

- The site build uses `next build --webpack` to avoid sandbox-related Turbopack failures in this environment.
- The extension build is produced through WXT and writes artifacts to `apps/extension/.output/`.

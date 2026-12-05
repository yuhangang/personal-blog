---
name: verify-site
description: >-
  Run static checks, repo invariants, headless Chromium audits, and screenshot
  inspections for personal-blog. Use after editing UI, styling, layouts, scroll
  or sticky behavior, PhotoViewer, Navigation, or routes, and before concluding
  any visual or interactive task.
---

# Verify Site

Use this workflow to turn UI and route verification into a tight, reproducible
loop before declaring work done.

## Steps

1. **Run the tight static loop**
   ```bash
   pnpm harness:fast
   ```
   Verifies TypeScript (`tsc --noEmit`), ESLint on modified files, and repo
   invariants (`scripts/harness/check-invariants.mjs`: local media paths,
   story plate indices, route links, Kertas tokens, focus ring guardrails, and
   `AGENTS.md` path pointers). Fix every failure before moving on.

2. **Run headless browser verification on affected routes**
   ```bash
   pnpm harness:verify --changed
   ```
   Useful flags:
   - `--routes /,/gallery,/pantai-timor` to target specific routes
   - `--url http://localhost:3200` to attach to an already-running dev server
   - `--dev` to spawn a temporary `next dev` server when `.next` is stale
   - `--reduced-motion` when touching animations, reveals, or scroll timelines
   - `--strict-taps` to fail on any mobile header/nav tap target under `44px`

   The script checks HTTP 200, console/page errors, owned-origin network
   failures, document horizontal overflow (`<= 1px`), visible image decoding,
   Navigation dialog open/Escape, and `PhotoViewer` open/`ArrowRight`/Index/Escape
   on photobook routes, writing `report.json` and PNGs to
   `.harness/artifacts/latest/`.

3. **Inspect captured screenshots**
   Read the desktop and mobile screenshots in `.harness/artifacts/latest/` for
   every modified route (plus `*-viewer-desktop.png` when touching
   `PhotoViewer` or photobooks). Confirm typography hierarchy, contrast,
   gutters, framing, and mobile fit visually — a passing exit code does not
   prove visual quality.

4. **Run the full ship gate**
   ```bash
   pnpm harness:check
   ```
   Runs `typecheck`, targeted `eslint` on modified files, `invariants`, and
   `pnpm build` (pass `-- --lint-all` for a full repo lint audit).

## Completion Criteria

- `pnpm harness:check` passes with exit code `0`.
- `pnpm harness:verify` passes for every impacted route on desktop (`1440×900`)
  and mobile (`390×844`) with zero console/page/network errors and `0px`
  horizontal overflow.
- Screenshots for every modified route have been visually inspected.

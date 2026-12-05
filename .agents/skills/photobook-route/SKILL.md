---
name: photobook-route
description: >-
  Workflow and invariants for editing or adding photobook routes (/angkor,
  /manaslu, /pantai-timor) and the shared PhotoViewer. Use when adding plates,
  changing horizontal rail timelines, adjusting --pv-* themes, or modifying
  native dialog lightbox behavior.
---

# Photobook Routes & PhotoViewer

All three photobooks (`/angkor`, `/manaslu`, `/pantai-timor`) are bespoke
horizontal editorial experiences sharing `src/components/common/PhotoViewer/`.

## Route Contracts

- **Single story source**: Keep plate order, aspect ratios, captions, and asset
  paths in the route's `story.ts` (`src/app/angkor/story.ts`,
  `src/app/manaslu/story.ts`, `src/app/pantai-timor/story.ts`). Preserve exact
  aspect framing (`--plate-ratio`) so photographs stay uncropped.
- **Thin viewer adapters**: Each route configures `PhotoViewer` through `--pv-*`
  CSS custom properties and route-specific props rather than forking dialog,
  keyboard, preload, or mobile scroll-snap logic.
- **Native `<dialog>` containment**: Keep focus trapping, `Escape` dismissal,
  and scroll containment (`overscroll-behavior: contain`) in `PhotoViewer`'s
  native `<dialog>`. Preserve keyboard focus rings (avoid bare `outline: none`
  outside `:focus:not(:focus-visible)`).
- **Shell registration**: Every live photobook route must be registered in:
  1. `GALLERY_PROJECTS` in `src/config/gallery.ts`
  2. `HIDDEN_ROUTES` in `src/components/common/Navigation/Navigation.tsx`
  3. `FOOTER_EXPLORE_LINKS` in `src/config/navigation.ts`
  4. `SITE_ROUTES` in `scripts/harness/shared.mjs` (when adding a new photobook)
- **Route-specific guide**: Read `src/app/pantai-timor/AGENTS.md` before editing
  `/pantai-timor` or `src/components/pantai-timor/`.

## Verification

1. Run `pnpm harness:invariants` to confirm every `story.ts` plate image and
   thumbnail exists under `public/`, indices are contiguous, and route links
   match.
2. Run browser verification across the photobooks (and `--reduced-motion` if
   touching rail timelines or transitions):
   ```bash
   pnpm harness:verify --routes /angkor,/manaslu,/pantai-timor
   ```
3. Inspect the desktop, mobile, and `*-viewer-desktop.png` screenshots in
   `.harness/artifacts/latest/`.

## Completion Criteria

- Zero missing plate/thumbnail assets and contiguous `0..N-1` plate indices.
- `PhotoViewer` opens from a rail plate, advances on `ArrowRight`, toggles the
  Contact Sheet on `I`, and closes cleanly on `Escape`.
- Zero document horizontal overflow on desktop and mobile.

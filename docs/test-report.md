# Test report

Date: 2026-12-09

## Build verification

| Check | Result |
|---|---|
| `npm run lint` | Pass with 2 non-blocking `@next/next/no-img-element` warnings |
| `npm run typecheck` | Pass |
| `npm run build` | Pass |
| Static export generated in `out/` | Pass |
| Static server smoke test at `http://localhost:4173` | Pass |
| Playwright Chromium launch with local executable | Pass |

## Browser capture verification

`node scripts/capture.js` was run against the production static export.

Covered:

- Desktop viewport: 1440 × 900
- Mobile viewport: 390 × 844, iPhone-class device metrics
- Scroll positions through the full cinematic timeline
- Final footer/end-of-page state
- WebGL canvas presence
- Console errors and warnings
- Image loading state

Results:

- WebGL canvas present: yes
- Critical console errors: none observed
- Page errors: none observed
- Desktop screenshots generated: yes, in `test-results/screenshots/`
- Mobile screenshots generated: yes, in `test-results/screenshots/`
- Mobile first frame: coffee branch visible above headline after responsive camera/framing fix

## Console warnings

Two upstream Three.js deprecation warnings remain:

- `THREE.Clock` deprecated in favour of `THREE.Timer` (emitted through the current React Three Fiber/drei dependency path)
- `PCFSoftShadowMap` removal/fallback warning

These are warnings, not runtime failures. They do not prevent rendering or interaction.

## Image-loading report note

The capture report marks several gallery images as `complete: false` when the browser is jumped directly to the page footer. The files exist in `out/images/`; this is a lazy/offscreen loading artifact of instantaneous test scrolling rather than missing production assets. The first editorial image is confirmed loaded with natural dimensions.

## Visual review notes

Improvements completed during the review cycles:

- First frame no longer presents as a blank canvas
- Mobile origin scene reframed so the plant is visible in portrait
- Procedural leaf geometry replaced flat placeholders with veined, shaped leaves
- Cherry transformation now uses shell/pulp/seed layering rather than a simple sphere swap
- Bean geometry includes groove/seam detail
- Roast lighting and floating bean composition strengthened
- Product label changed to a runtime gold MIZIZI texture
- Product reveal lighting strengthened
- Espresso machine/cup composition adjusted
- Runtime-generated editorial stills replaced Blender-generated imagery

Known creative limitation:

The result is a polished real-time WebGL interpretation, but it is not true photorealistic fluid simulation. The espresso pour, cherry split and particles are procedural approximations chosen because the project direction was changed to avoid Blender-rendered sequences and keep the final implementation in runtime Three.js/GSAP.

## Reduced motion

The reduced-motion path bypasses the pinned WebGL storytelling section and displays static editorial story cards. This keeps content understandable without scroll-scrubbed animation.

## Forms

Wholesale/contact forms validate locally and show demonstration feedback. They intentionally do not transmit data to a real business. Automated Chromium validation confirmed four invalid empty-required-field messages and a successful valid wholesale submission state.

## Recordings

`scripts/record-scroll.js` produces demonstration captures in `test-results/videos/`:

- `mizizi-scroll-desktop.webm` — desktop scroll demonstration
- `mizizi-portrait-source.webm` — portrait source capture
- `mizizi-tiktok-portrait.mp4` — processed 40.1-second 720 × 1280 H.264 social/video deliverable

Curated copies of the key captures and both MP4 deliverables are also stored in `docs/captures/` so they remain available in the repository while raw test output stays ignored.


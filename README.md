# MIZIZI COFFEE

A cinematic scroll-storytelling concept website for **MIZIZI COFFEE**, a fictional premium Kenyan specialty coffee brand.

The project is a portfolio demonstration of real-time 3D, scroll-driven animation, editorial art direction and frontend engineering. It is not a real coffee business and does not make commercial, sourcing, certification or production claims.

## Experience

The pinned opening sequence follows coffee through seven scenes:

1. Origin — procedural coffee branch and cherries
2. Harvest — selected cherry detaches and falls
3. Transformation — cherry shell, seeds and bean transition
4. Roast — roaster, floating beans and colour transformation
5. Grind — grinder and falling grounds
6. Espresso — machine, cup, pour, surface and crema
7. Product reveal — forest-green MIZIZI pack, gold label and scattered beans

The cinematic sequence is built at runtime with Three.js/React Three Fiber and scrubbed with GSAP ScrollTrigger. The wider site includes story, collection, brewing, gallery, wholesale enquiry, contact and footer sections.

## Stack

- Next.js 16, React 19, TypeScript
- GSAP 3 + ScrollTrigger + `@gsap/react`
- Three.js + React Three Fiber + drei
- Static export through Next.js
- Playwright for browser verification and captures
- FFmpeg for final video preparation

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production build

```bash
npm run typecheck
npm run build
```

The static site is exported to `out/`.

Serve the production output locally:

```bash
python3 -m http.server 4173 --directory out
```

Open `http://localhost:4173`.

## Verification captures

Start the static server first, then run:

```bash
node scripts/capture.js
```

This writes desktop/mobile screenshots and console reports to `test-results/screenshots/`.

Runtime editorial stills can be regenerated with:

```bash
node scripts/capture-stills.js
```

They are written to `public/images/` and are used by the editorial sections and Open Graph metadata.

## Accessibility and reduced motion

- Semantic sections and headings
- Skip link and labelled navigation
- Keyboard-accessible links, buttons and forms
- Visible focus states
- Client-side validation feedback
- `prefers-reduced-motion` replaces the pinned cinematic sequence with static editorial story cards

## Fictional-brand disclosure

MIZIZI COFFEE is fictional. Product names, business copy and forms are interface demonstrations only. Forms validate and provide feedback locally but do not transmit enquiries to a real wholesaler or coffee company.

## Documentation

- `docs/asset-register.md` — third-party asset and licence register
- `docs/animation-timeline.md` — cinematic scene timing and implementation notes
- `docs/test-report.md` — verification results and known limitations
- `test-results/screenshots/` — desktop and mobile visual captures
- `test-results/videos/` — generated demonstration recordings, when present
- `docs/captures/` — curated screenshots plus the desktop scroll video and 40-second vertical portfolio video

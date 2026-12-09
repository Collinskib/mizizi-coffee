# Animation timeline

The cinematic story is a single pinned `.cinematic-shell` section scrubbed with GSAP ScrollTrigger. Progress is normalized from 0 to 1 and passed into the Three.js scene through a shared mutable ref. All scenes reverse naturally because object positions, opacity, colour and camera keys are functions of scroll progress.

## Scroll ranges

| Range | Scene | Runtime behaviour |
|---|---|---|
| 0.000–0.125 | 01 Origin | Camera reveals a procedural coffee branch; leaves sway; cherries catch warm light |
| 0.125–0.245 | 02 Harvest | Camera tracks one cherry; the cherry detaches and falls while branch elements recede |
| 0.245–0.405 | 03 Transformation | Cherry centres, skin separates, pulp becomes visible, two seeds split, hero seed transforms toward a green bean |
| 0.405–0.535 | 04 Roast | Roaster enters; beans tumble; hero bean shifts from green to roasted brown under warm amber light |
| 0.535–0.660 | 05 Grind | Grinder enters; beans drop; ground-coffee particles fall and collect |
| 0.660–0.805 | 06 Espresso | Machine and cup settle; pour stream appears; surface and crema grow in the cup |
| 0.805–0.965 | 07 Product | Espresso scene exits; pack rises and rotates; gold MIZIZI label appears; beans scatter into composition |
| 0.965–1.000 | Release | Product composition settles and the page transitions into the editorial website |

## Camera path

`CameraRig` interpolates position and look-target keys across the normalized timeline. Mobile aspect ratios increase camera distance to preserve framing. This avoids abruptly cropping the central subject on portrait screens.

## Scene copy

GSAP controls scene copy separately with per-scene fade and vertical movement. The first headline remains visible at load, solving the blank first impression while still allowing scroll-led transitions.

## Performance decisions

- Real-time GLB/procedural rendering rather than large pre-rendered image sequences
- Static export and local GLB delivery
- Reused procedural bean geometry
- Low-count sparkles/particles
- Conditional opacity/visibility by scene weight
- Reduced device pixel ratio ceiling (`dpr={[1, 1.75]}`)
- Reduced-motion fallback bypasses the pinned WebGL narrative

## Reverse playback

There are no one-way imperatives in the scene logic. Every animation reads the current scroll progress each frame, so scrolling up reverses camera position, object transforms, colour states, opacity and particle visibility coherently.

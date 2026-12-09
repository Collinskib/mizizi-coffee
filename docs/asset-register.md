# Asset and licence register

MIZIZI COFFEE uses a mixture of runtime procedural geometry and downloaded GLB models. Licences were checked before use. CC0 assets permit commercial use without attribution; the CC BY coffee harvest model is credited in the website footer even though the current cinematic branch is primarily procedural.

## Active runtime GLB assets

| Local file | Asset | Source | Creator / publisher | Licence | Use in project |
|---|---|---|---|---|---|
| `public/models/roaster.glb` | Drum Coffee Roaster | https://3dassets.dev/assets/coffee-roastery-and-cupping-room-coffee-roastery-and-c-3c00373a | 3DAssets.dev, Coffee Roastery and Cupping Room | CC0 1.0 Universal | Roast scene machine |
| `public/models/grinder.glb` | Coffee Grinder | https://3dassets.dev/assets/coffee-roastery-and-cupping-room-coffee-roastery-and-c-ec93e5ef | 3DAssets.dev, Coffee Roastery and Cupping Room | CC0 1.0 Universal | Grinding scene machine |
| `public/models/espresso-machine.glb` | Espresso Machine | https://tevy.dev/models/espresso-machine | tevy.dev | CC0 1.0 | Espresso scene machine |
| `public/models/espresso-cup.glb` | Espresso Cup | https://tevy.dev/models/espresso-cup | tevy.dev | CC0 1.0 | Espresso cup and final pour composition |
| `public/models/coffee-bag.glb` | Blank Coffee Bag | https://mint.gg/free-3d-models/blank-coffee-bag | Mint | CC0 1.0 Universal | Base packaging mesh, retinted forest green with custom runtime gold MIZIZI label |

## Downloaded reference or reserve assets

These files remain in the asset library but are not central active meshes in the current runtime cut.

| Local file | Asset | Source | Creator / publisher | Licence | Status |
|---|---|---|---|---|---|
| `public/models/coffee-harvest.glb` / `assets/downloads/plant/coffee-harvest.glb` | Coffee, harvest stage | https://open3dmodel.org/models/plants-drinks-spices-fibres/ | Open 3D Models | CC BY 4.0 | Reference/reserve botanical model; footer attribution included |
| `public/models/coffee-plant.glb` / `assets/downloads/plant/potted-coffee-plant.glb` | Potted Coffee Plant | https://mint.gg/free-3d-models/potted-coffee-plant | Mint | CC0 1.0 Universal | Reference/reserve plant model |
| `public/models/coffee-sack.glb` / `assets/downloads/sack/green-coffee-sack.glb` | Green Coffee Sack | https://3dassets.dev/assets/coffee-roastery-and-cupping-room-coffee-roastery-and-c-013240da | 3DAssets.dev | CC0 1.0 Universal | Reference/reserve set-dressing model |

## Procedural assets created for this project

| Asset | Implementation | Licence/status |
|---|---|---|
| Coffee branch, leaves and cherry clusters | Runtime Three.js geometry and materials in `components/CoffeeCanvas.tsx` | Project-created |
| Falling cherry, splitting skin, interior pulp and seeds | Runtime procedural geometry in `components/CoffeeCanvas.tsx` | Project-created |
| Green/roasted coffee beans | Runtime procedural bean geometry with groove/seam details | Project-created |
| Grinder particles and espresso liquid/crema | Runtime procedural meshes and particles | Project-created |
| MIZIZI gold packaging label | Runtime canvas-generated texture in `components/CoffeeCanvas.tsx` | Project-created |
| Editorial stills and Open Graph image | Captured from the runtime Three.js experience by `scripts/capture-stills.js` | Project-created output, incorporating the licensed models listed above |

## Notes

- No purchased assets were used.
- No asset was used without an identified licence.
- The original downloaded GLBs are retained under `assets/downloads/`; web copies are under `public/models/`.
- Blender files under `assets/blender/` are exploratory artifacts from an earlier production pass. The final visual system intentionally uses runtime Three.js/GSAP rather than Blender-rendered sequences.

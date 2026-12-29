# Characters: Vos zoekt een vriendje

What a page generator needs to place the approved characters, so it does not have to read the sheets or their generators. Colours, proportions and construction are in `../style-guide.md`; the sheets in this folder are the source of truth for shapes. All sheets share one base scale and the style guide's light (upper right).

Bounds are at scale 1, relative to the pose's origin (x to the right, y down; negative y is above the origin).

## Fox (the main character)

- **Use:** `foxPose(pose, { expression, facing })` from `../generators/fox.mjs`. It returns a self-contained group with its own `<defs>`; place it with a wrapping `<g transform="translate(x y) scale(s)">`. Mark it `<!-- from characters/fox.svg#pose-<pose> + expression-<expression> -->`.
- **Origin:** at the feet.
- **Facing:** right, except `sit-sad` (left). `facing: 'left' | 'right'` flips a pose before it is shaded; never flip with a negative `scale()`.
- **Expressions:** `neutral`, `hopeful`, `ouch`, `sad`, `happy`. Any of them fits any pose.

| Pose | Own expression | Bounds (x, y) |
| --- | --- | --- |
| `stand` | neutral | -189..133, -247..7 |
| `look-up` | hopeful | -137..104, -274..7 |
| `ouch` | ouch | -193..82, -261..7 |
| `sit-sad` | sad | -113..92, -234..15 |
| `play` | happy | -208..121, -291..7 |

Scales used so far: 0.5 (wide shot), 0.64 (two characters, wide), 1.1–1.4 (medium), 1.68 (close).

## Hare

Redesign "round and soft", approved by the human on 2026-12-29; it replaces the design approved on 2026-10-27.

- **Use:** `sheetPose('hare', pose, transform)` from `../generators/sheet-pose.mjs`. It copies the pose unchanged, with the defs it needs.
- **Origin:** on the ground under the seat (`greet`, `sit`) or under the hop (`play`, whose feet are 11 above it; the contact shadow lies on the ground). **Facing:** 3/4 left. No pose function yet, so no expression swaps or flips.
- **Expressions on the sheet:** `friendly`, `happy` (closed smiling eyes), `curious` (for reference; each pose has its own face: `greet` and `sit` friendly, `play` happy).
- **Turnaround on the sheet:** `view-front`, `view-34`, `view-side`, standing. The upright ear is Hare's right ear, the folded one its left.
- **Paws:** three fingers and a thumb; three toes. Shapes: `open` (palm view, rose pad) and `rest` (back view; palm view only on the far arm of `view-34`). `greet`: right paw waves, `open`; left paw on the belly, `rest`. `sit`: both `rest`, on the thighs. `play`: both `open`, thrown up.
- **Size:** about Fox's height including the ears when seated; 285 high when standing, and the hop reaches 316 above the ground. When Hare appears with Fox, use the same scale for both.

| Pose | Bounds (x, y), with contact shadow |
| --- | --- |
| `greet` | -104..88, -260..8 |
| `sit` | -92..88, -262..8 |
| `play` | -135..84, -316..6 |

## Hedgehog

- **Use:** `sheetPose('hedgehog', pose, transform)`. **Origin:** at the feet. **Facing:** left.
- **Expressions on the sheet:** `calm`, `startled`.
- **Size:** about a third of Fox's height. Use the same scale as Fox.

| Pose | Bounds (x, y) |
| --- | --- |
| `walk` | -62..57, -76..5 |
| `startled` | -58..67, -100..5 |

## Bird

- **Use:** `sheetPose('bird', pose, transform)`. The sheet shows poses at 2.2×; `sheetPose` replaces that transform, so pass the page's own scale.
- **Origin:** `perch` at the feet on the twig; `takeoff` and `fly` at the centre of the body. **Facing:** `perch` faces left; `takeoff` and `fly` head up and to the right.
- **Expressions on the sheet:** `cheerful`, `surprised`.
- **Size:** about 100 units from beak to tail tip, much smaller than Fox. Use the same scale as Fox.

| Pose | Bounds (x, y) |
| --- | --- |
| `perch` | -88..79, -101..11 |
| `takeoff` | -63..56, -85..57 |
| `fly` | -72..90, -79..58 |

# Characters: In de tuin van opa

What a page generator needs to place the approved characters, so it does not have to read the sheets or their generators. Colours, proportions and construction are in `../style-guide.md`; the sheets in this folder are the source of truth for shapes.

Bounds are at scale 1, relative to the origin (x to the right, y down; negative y is above the origin).

## The child (het kind, the narrator)

- **Use:** `childPose(pose, { expression, facing, id, c, shadow })` from `../generators/child.mjs`. It returns a self-contained group with its own `<defs>`. Pass a page's `Crayon` as `c` so the defs go into the page's defs and share its stroke patterns (otherwise about 22 KB of defs per pose). Place it with a wrapping `<g transform="translate(x y) scale(s)">`. Mark it `<!-- from characters/child.svg#pose-<pose> + expression-<expression> -->`. The group carries its own wax filter; don't wrap it in the page's wax filter.
- **Origin:** on the ground between the feet, at the sole line (y = 0). `sit-eat` is the exception: its origin is on the bench seat top, under the hips, and the boots dangle to about y 36. The page draws the bench with its seat top through the origin.
- **Contact shadow:** included for the standing poses (a hatched violet lens at y 0). `shadow: false` turns it off. `sit-eat` has none, so the page draws one under the bench.
- **Facing:** right, in three-quarter view. The light is from the upper left. `facing: 'left'` mirrors the drawing before it is shaded; never flip with a negative `scale()`.
- **Expressions** (any fits any pose; the head keeps the pose's tilt): `happy` (open smile with tongue), `wonder` (tall eyes, raised brows, small "o" mouth), `concentrating` (eyes cast down, tongue tip out at the mouth corner), `delighted` (eyes squeezed into arcs, big grin, stronger cheeks).

| Pose | Gesture | Own expression | Bounds at scale 1 (x, y) |
| --- | --- | --- | --- |
| `walk` | striding right, leaning forward, arms swinging (page 1) | happy | -42..77, -288..1 |
| `crouch` | squatting, near knee up, near hand reaching to the ground ahead | concentrating | -61..92, -233..2 |
| `point` | standing, far arm pointing forward and down to the right (page 5, at the sprout) | delighted | -37..85, -287..1 |
| `look-up` | standing, leaning back slightly, head tilted up (page 7, cover) | wonder | -92..29, -286..1 |
| `sit-eat` | sitting, legs dangling, near hand holding a seed at the mouth, far hand cupping seeds on the lap (page 8) | happy | -73..73, -239..36 (origin on the seat) |

Bounds include Bézier control points and leave out the contact shadow (about ±50 × 6 at y 0). With `facing: 'left'`, mirror the x range.

- **Size:** about 270–290 from the soles to the top of the hair at scale 1, plus about 20 for the cowlick; head about 105. Grandpa is about 1.6 × the child: place both at the same scale on shared pages.
- **Scales:** page 1 about 0.8–0.9; page 5 about 1.1–1.2; page 7 and the cover about 0.8; page 8 about 1.0. Page 2: draw the hands at full size on the page rather than scaling a pose up.
- **Code worth reusing** (in `child.mjs`): `elbowFor` (aims a hand at a point) and `compact()` (whole-unit path data, which saves a lot of bytes). `windTubeWay` (consistent winding for merged forms) is in `crayon.mjs`.

## Hands (both people)

Arm and hand are always **one merged form**: `c.form(armTube + hand + fingers + thumb, { ...skin, merged: true })` from `crayon.mjs`. Every part must wind like `tube()` (use `windTubeWay` for hand outlines). The outline then only shows along the outside of the silhouette (each stroke is masked to its own outer band), so there are no seams at the wrist or round the fingers. Fingers, a thumb in front of the palm and knuckles are suggested inside with light `skinLine` pencil lines (`extra`, opacity about 0.5–0.6), never with separately outlined pieces. A cuff or sleeve may overlap the top of the forearm. Any new hand (a page drawing one at close-up size) follows the same rule.

## Grandpa

- **Use:** `grandpaPose(pose, { expression, facing, id, crayon })` from `../generators/grandpa.mjs`. Without `crayon` it returns a self-contained group with its own `<defs>` (about 45–49 KB); pass the page's `Crayon` (`crayon: c`) to put the defs in the page's `<defs>` and share its stroke patterns (recommended, saves about 10 KB per use). Place it with a wrapping `<g transform="translate(x y) scale(s)">`. Mark it `<!-- from characters/grandpa.svg#pose-<pose> + expression-<expression> -->`. Pass `id` when grandpa appears twice in one file.
- **Origin:** at the feet, on the ground (y = 0). The hatched contact shadow is included. In `sit` the origin is still at the feet; the seat top of the bench is at y = -110 (the page draws the bench, seat top through y = -110, under his hips from about x = -60 to 70).
- **Facing:** right (three-quarter view). `facing: 'left'` mirrors the geometry before shading, so the light stays upper left; never flip with a negative `scale()`. Page 1: `wave` with `facing: 'left'` (he waves towards the child coming from the left). Page 7 and the cover: `look-up`, facing right. Page 8: `sit`, facing right or left towards the child.
- **Expressions:** `smile` (crinkled happy eyes behind the glasses, moustache ends lifted, small open smile), `proud` (open eyes looking up, raised brows, open smile), `chewing` (closed content eyes, lopsided moustache, closed chewing mouth, puffed cheek). Any expression fits any pose; the head keeps the pose's tilt.

| Pose | Own expression | Bounds at scale 1 (x, y) | Notes |
| --- | --- | --- | --- |
| `wave` | smile | -61..159, -431..8 | far arm raised, open hand up and out at about (122..159, -326..-380); near arm hanging; leans slightly forward |
| `look-up` | proud | -118..62, -430..8 | head tilted back 20°, body leaning back, hands behind his back (near elbow sticks out behind) |
| `sit` | chewing | -76..104, -390..9 | sitting on a bench (seat top y = -110), near hand on the knee, far hand raised to the chin with a seed |

Bounds include Bézier control points, so they are a little generous. With `facing: 'left'`, mirror the x range.

- **Close-up hand (page 2):** `grandpaHand('place', { size, angle, facing, seed, id, crayon })`: grandpa's forearm with the rolled orange-red cuff and sleeve, thumb and index finger pinching a striped seed. Origin: the seed (put it on the hole). `angle` is the direction of the fingers (degrees clockwise from up; default 222 = down-left), so the arm comes in from the upper right; `facing: 'left'` brings it from the upper left. Draw at the size the page needs with `size` instead of scaling the group (keeps the stroke scale): `size: 4` (default, hand about 150 long) has bounds -29..353, -444..13; `size: 3` has -22..265, -333..10. The sleeve end is not finished: let it run off the page edge. `seed: false` leaves the seed out (for a hand that only steadies the soil).
- **Size:** 430 units tall at scale 1 including the hat (head about 90, hat brim about 175 wide). The child (270) is about 0.63 of grandpa; the bird about a tenth; the sunflower in bloom (480–520) is taller than grandpa at the same scale.
- **Scales:** 0.8–1.3 like every character. Use the same scale for grandpa, the child and the sunflower on a page: page 1 about 0.85–0.95, the cover and page 7 about 0.75–0.85, page 8 about 1.0–1.1.
- **Sheet:** poses at scale 1, head close-ups at 1.5 (they reuse the pose heads, so use `grandpaPose` rather than `sheetPose` for expressions), and `hand-place` at close-up size.

## The sunflower (growth stages: cover, pages 2–8)

- **Use:** `sunflower(stage, { facing, id, c, size, glow, overcast })` from `../generators/sunflower.mjs`. Pass the page's own `Crayon` as `c`: the defs go into it and the stroke masks are shared (without `c` the group carries its own `<defs>` and stroke patterns, about 20 KB extra per copy). Place it with a wrapping `<g transform="translate(x y) scale(s)">`. Give each copy in one file its own `id` (default `sunflower-<stage>[-left]`). Mark it `<!-- from characters/sunflower.svg#pose-<stage> -->`.
- **Stages:** `seed`, `seed-soil`, `sprout`, `small`, `medium`, `large`, `bloom`, `seedhead`, `seedhead-cut` (`SUNFLOWER_STAGES`).
- **Origin:** plants (`sprout` to `seedhead`): the stem base on the ground (0,0); the contact shadow is included. `seed`, `seed-soil`: the seed's centre. `seedhead-cut`: the centre of the disk.
- **Facing:** drawn facing right: the head turns (`bloom`), nods (`large`) or hangs (`seedhead`) to the right. `facing: 'left'` mirrors the geometry before shading, so the light stays upper left. Never flip with a negative `scale()`.
- **Options:**
  - `size`: seed length. `seed` is 11 by default; use about 22–26 for the close-up on page 2, drawn at scale 1 next to the hands. `seed-soil` is 20 by default. A seed of 18 or more gets texture strokes.
  - `glow: true` (`seed-soil`, page 4): a soft warm sun-yellow glow around the pocket.
  - `overcast: true` (page 3): no light strokes, softer shade, contact shadow 0.3.
- **Head group:** in `large`, `bloom` and `seedhead` the head is `<id>-head`, for a gentle nod. Pivot at the stem top: `bloom` (16, -378), `large` (8, -268), `seedhead` (84, -380); mirror x for `facing: 'left'`.
- **Soil cut-away (pages 3–4):** `seed-soil` is only the pocket: a darker hollow, crumbs and the seed. The page draws the mound and its bands (topsoil `soil`, a `soilLight` band, `sand` at the bottom) and places the pocket in the topsoil.

| Stage | What | Bounds at scale 1 (x, y) |
| --- | --- | --- |
| `seed` | striped teardrop seed, 6 × 11, pointed end up-right | -5..4, -7..7 (size 26: -11..11, -16..16) |
| `seed-soil` | the seed in its pocket of soil | -45..42, -29..24 (with `glow`: -45..42, -34..33) |
| `sprout` | hooked stem, two oval seed leaves, seed hull on the left tip; about 40 tall (50 with leaves) | -22..21, -50..6 |
| `small` | seed leaves low, two pairs of small heart leaves; about 90 | -28..39, -96..8 |
| `medium` | straight young stem, six leaves, youngest folded up; about 180 | -62..65, -180..11 |
| `large` | big drooping leaves, closed spiky green bud nodding right; about 300 | -92..94, -322..14 |
| `bloom` | taller than grandpa: about 497; head about 212 across, two petal rings, spiral disk | -128..130, -497..17 |
| `seedhead` | stem bent over, ripe head hanging to the lower right, about 160 across, wilted petals, striped seeds | -113..175, -415..17 |
| `seedhead-cut` | the ripe head cut off, face on, gaps in the dry petals, stem stub to the lower right (page 8) | -80..81, -67..94 |

Bounds are measured from renders and include the contact shadow. With `facing: 'left'`, mirror the x range.

**Size and scales:** the same base scale as the people (grandpa 430, the child 270, the `bloom` 497), so draw the flower at grandpa's scale on the page. Page 7 about 0.75–0.85 (ground at y 700, scale 0.85 puts the head top near y 280); page 6 `small`, `medium` and `large` at 1 with the ground at y 640; page 5 `sprout` at 1.2–1.4; pages 3–4 `seed-soil` at 1–1.3; page 2 `seed` with `size` about 24 at scale 1; page 8 `seedhead-cut` (or `seedhead`) at 0.8–1. Stay within 0.8–1.4 where possible: larger scales coarsen the strokes.

**resvg:** a 1700×900 sheet crashed resvg's grey render (a filter size mismatch); 1750×900 rendered fine. If a render crashes, try a slightly different canvas or filter region.

## The little bird (page 8 only)

- **Use:** `birdPose(pose, { facing, id })` from `../generators/bird.mjs`. It returns a self-contained group with its own `<defs>`, its own wax filter and its contact shadow. Place it with a wrapping `<g transform="translate(x y) scale(s)">`. Mark it `<!-- from characters/bird.svg#pose-<pose> -->`. Pass a unique `id` if a page places the same pose twice.
- **Origin:** at the feet, on the perch or ground top (y = 0). The toes reach about y 1 and the contact shadow about y 3. The page draws the bench or ground with its top edge through the origin.
- **Facing:** right by default. `facing: 'left'` mirrors the points before shading, so the light stays on the upper left. Never flip with a negative `scale()`.
- **Look:** a round body merged with the head, blue cap, back, wing and short tail, cream face and breast, a small dark tapered beak, a dark oval eye with a glint on the upper left, thin dark legs. The outline is `birdLine`, heavier on the lower right.
- **Expressions:** none separately; the head tilt carries the mood. The contact shadow under the feet is faint; page 8 may add its own on the bench.

| Pose | Meaning | Bounds at scale 1, facing right (x, y) |
| --- | --- | --- |
| `perch` | perched, watching, head level | -32.7..30.5, -45.6..7.8 |
| `cock` | head tilted back about 24° (beak up), curious; tail flicked up, body slightly more upright | -35.1..30, -52.8..7.4 |

Bounds include Bézier control points and the contact shadow, so they are a little generous. With `facing: 'left'`, mirror the x range.

**Size:** about 46 units from crown to feet at scale 1, about a tenth of grandpa's height. On page 8 use a scale of 0.9–1.2.

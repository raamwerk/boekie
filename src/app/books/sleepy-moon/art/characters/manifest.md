# Characters: De maan kan niet slapen

What a page generator needs to place the approved characters, so it does not have to read the sheets or their generators. Colours, proportions and construction are in `../style-guide.md`; the sheets in this folder are the source of truth for shapes. All sheets share one base scale: the moon's radius is 118 at scale 1.

Bounds are at scale 1, relative to the origin (x to the right, y down; negative y is above the origin).

## The moon (she, the main character)

- **Use:** `moon(mood, { tilt, turn, small, key, breath, id })` from `../generators/moon.mjs`. It returns a self-contained group with its own `<defs>` and ids prefixed `moon-<mood>` (pass `id` if the same mood appears twice in one file). Place it with a wrapping `<g transform="translate(x y) scale(s)">`. Mark it `<!-- from characters/moon.svg#expression-<mood> -->`.
- **Origin:** the centre of the disc. `MOON_R` (118) is the disc radius at scale 1.
- **Light:** from within, brightest at the upper left, with a lavender shade on the lower right. It stays fixed whatever the tilt or turn, so never rotate or flip the group itself; use the options.
- **Moods:** `awake` (cover, pages 1, 3, 5, 6), `sigh` (page 2: half-lidded drooping eyes, pursed mouth, breath wisps), `wide` (page 4: big round eyes, high brows, small open mouth), `yawn` (page 7: squeezed eyes, big open mouth), `asleep` (page 8: closed eyes with lashes, tiny smile, rosier cheeks).
- **Options:**
  - `turn`: degrees around the sphere; negative looks to the viewer's left. Default -8; keep it away from 0. Use positive values to look right.
  - `tilt`: degrees clockwise. Defaults: awake 0, sigh 7, wide 0, yawn -6, asleep 9.
  - `small: true`: heavier marks, two craters, one glint. Use it at scale 0.6 and below.
  - `key: 'dawn'`: page 8, with a paler base and shadow.
  - `breath`: the sigh's wisps, on by default for `sigh` (`breath: false` turns them off). They leave the mouth on the side she turns to.
- **Glow:** not included. Draw it in the page background with `glowGradient` from `paint.mjs`, centred on the moon.
- **No "Zzz" marks:** sleep marks are scenery, drawn on the page.

| Mood | Bounds at scale 1 (x, y) |
| --- | --- |
| `awake`, `wide`, `yawn`, `asleep` | -120..120, -120..120 (the disc) |
| `sigh` (with breath) | -155..120, -120..120 at the default turn -8; about -120..165 with a positive turn |

**Size:** the moon sets the book's scale. Stars are 0.25–0.4 of her radius and the cloud is about 1.5 times her radius wide; use the same reference scale for all of them.

**Scales:** about 1.8–2.0 for page 4 (her face fills the upper two thirds), 1.3–1.5 for pages 2 and 7 (large, in the lower half), 1.0–1.1 for the cover and page 5, 0.6 with `small` for pages 3 and 6, and 0.4–0.45 with `small` for pages 1 and 8 (`key: 'dawn'` on page 8).

## The owl (page 3)

- **Use:** `owlPose(pose, { expression, facing, id })` from `../generators/owl.mjs`. It returns a self-contained group with its own `<defs>`; place it with a wrapping `<g transform="translate(x y) scale(s)">`. Mark it `<!-- from characters/owl.svg#pose-<pose> + expression-<expression> -->`.
- **Origin:** at the feet, on the top of the branch (y = 0). The toes curl over the branch front to about y = 7, and the soft contact shadow sits on the branch top. The page draws its own branch with its top edge through the origin. The tail hangs in front of the branch, down to about y = 14.
- **Facing:** left, looking up towards the moon. The light always comes from the side the owl faces (the moon is where it looks), so put the moon on that side of the page. `facing: 'left' | 'right'` flips a pose before it is shaded, so the light flips with it. Never flip with a negative `scale()`.
- **Expressions:** `listening` (kind, attentive, pupils up towards the moon), `singing` (eyes softly half-closed, round open "oo" beak), `sleepy` (eyes closed in soft arcs, brows drooping). Any of them fits any pose; the head keeps the pose's upward tilt.

| Pose | Own expression | Bounds (x, y) |
| --- | --- | --- |
| `perch` | listening | -80..69, -193..14 |
| `sing` | singing | -98..73, -200..19 (near wing lifted out to the left; body leans back slightly) |

Bounds include Bézier control points, so they are a little generous. With `facing: 'right'`, mirror the x range.

**Size:** about 205 units tall at scale 1 (ear tuft to tail), about 0.85 of the moon's diameter. On page 3 the owl is in the foreground and the moon far behind, so the owl may be drawn larger than the moon; a scale of about 1.0–1.3 suits the medium shot.

## Stars (the stars that come closer, page 5)

- **Use:** `star(pose, { expression, size, light, seed, twinkle, glint, id })` from `../generators/stars.mjs`. It returns a self-contained group with its own `<defs>`. Place it with a wrapping `<g transform="translate(x y) scale(s)">`, and give each star on a page its own `id`. Mark it `<!-- from characters/stars.svg#pose-<pose> + expression-<expression> -->`.
- **Origin:** at the star's centre. Each star has a soft glow (radius 2× the star's outer radius) around the origin; keep it out of the text zone. Overlapping glows add up, so space the stars or use smaller sizes.
- **Light:** `light` is the direction from the star towards the moon, in degrees (0 = right, -90 = up, 180 = left; default -45, upper right). Set it for each star so its light side faces the moon and its lavender shade side faces away. Don't flip or rotate a finished star: tilt comes from the pose, light from `light`.
- **Variation:** `seed` changes arm lengths and angles slightly, so a group of stars with the same pose doesn't look cloned. Mix poses, sizes and seeds.
- **Expressions:** `open` (gentle, friendly), `blink` (eyes shut, glow at 0.7), `smile` (half-moon happy eyes, open smile). Any of them fits any pose and size. Page 5 uses only `open` and `smile`: its stars are awake.
- **Twinkle animation (optional):** `twinkle: true` or `{ delay, period = 5 }`, and add `STAR_TWINKLE_CSS` to the page's `<style>` (it includes the reduced-motion opt-out). A soft sparkle, never on/off: the glow swells (scale 0.94 → 1.05) and brightens (opacity 0.72 → 1), a small four-point glint on one arm tip grows, turns a little and fades, and the body with its face swells by 3.5%. The eyes don't change. The three parts are sibling animated elements, so each star bakes as three layers. Stagger `delay` per star. The static frame (and every render) shows the full glow and the glint at 0.9.
- **Glint:** `glint` is the direction in degrees of the arm tip that carries it (the nearest tip is used; default the tip facing `light`). Pick a tip that points into open sky, off the moon and other stars. The glint reaches about 0.45R beyond the tip; its size and tilt vary with `seed`.
- **Size:** `small`, `medium` or `large` (or a number) sets the outer radius to 30, 38 or 47: 0.25, 0.32 or 0.4 of the moon's radius. Use the moon's scale for the stars too. On page 5 (medium shot, stars large and close) a page scale of 1.2–1.6 suits; check that a star's face stays readable.

| Pose | Gesture | Bounds (x, y), medium | small | large |
| --- | --- | --- | --- | --- |
| `float` | upright, calm | -36..36, -38..32 | -28..29, -30..25 | -44..45, -48..39 |
| `tilt-left` | leaning left (-22°), trailing leg kicked out | -36..29, -36..34 | -29..23, -28..27 | -45..35, -44..42 |
| `tilt-right` | leaning right (20°), leading arm raised | -29..37, -36..34 | -23..29, -29..27 | -35..46, -45..42 |

Bounds are for the body; the glow reaches ±2R (±60, ±76, ±94).

## The little cloud and the blanket (pages 6–8)

- **Use:** `cloudPose(pose, { expression, facing, light, key, id })` from `../generators/cloud.mjs`. It returns a self-contained group with its own `<defs>`; place it with a wrapping `<g transform="translate(x y) scale(s)">`. Mark it `<!-- from characters/cloud.svg#pose-<pose> + expression-<expression> -->`. Pass `id` if the same pose appears twice on a page.
- **Origin:** the bottom centre of the cloud. The cloud's bottom is flat-ish at y ≈ 0.
- **Facing:** right. `facing: 'left'` mirrors the drawing before it is shaded; never flip with a negative `scale()`.
- **Light:** `light: 'left' | 'right'` is the side the moon (or the sun on page 8) is on. It defaults to the side the cloud faces.
- **Colours:** `key: 'sleepy'` (default, pages 6–7) or `'dawn'` (page 8: rose light `#f2c9cf`, shadow `#a38bbd`).
- **Expressions:** `friendly` (open eyes), `caring` (smiling closed eyes, raised inner brows, wider smile), `asleep` (closed lids curving down, lash flicks, small round mouth). Any expression fits any pose.
- **Size:** about 195 wide and 120 tall at scale 1, about 0.8 of the moon's diameter. Use the same scale as the moon.

| Pose | Own expression | Bounds (x, y) | Notes |
| --- | --- | --- | --- |
| `carry` | caring | -96..120, -122..65 | Includes the carried blanket, folded over the near arm and hanging about 65 below the origin in front of the cloud's lower right; the hand sticks out to the right of the fold. |
| `float` | friendly | -96..101, -122..2 | Empty-handed; near arm raised a little. For watching or tucking in. |
| `asleep` | asleep | -96..96, -94..2 | Curled up low and flat, the near arm tucked under the face. |

### The blanket

- **Use:** `blanket(state, { light, facing, top, id })` from `../generators/cloud.mjs`. It returns a self-contained group. Mark it `<!-- from characters/cloud.svg#pose-blanket-<state> -->`.
- **Colours:** grey `#a9a8c4`, shadow `#7f7ca6`, stitching `#d8d6ea`; scalloped hems with running stitches. Sleepy colours only.
- **Options:** `light: 'left' | 'right'` is the lit side (default `'left'` for `tucked`, because the moon is brightest at her upper left; `'right'` for `carried`). `facing: 'left'` mirrors the drawing (never flip with a negative `scale()`). `top` applies to `tucked` only (see below).

| State | Anchor (origin) | Bounds (x, y) at the default `top` |
| --- | --- | --- |
| `carried` | The carrying cloud's bottom centre; `cloudPose('carry')` already includes it. | 12..100, -39..65 |
| `tucked` | **The centre of the moon's disc**, sized for a moon of radius 118 at scale 1. | -216..216, 70..285 (cloth 88..285; above that, its soft shadow on the moon, clipped to her disc) |

- **Carried:** folded and hung over the cloud's near arm, with the hand sticking out to the right of the fold (x ≈ 77..99). The front end hangs to a low corner on the body side (about x 20, y 59); the back end shows below it on the outside (about x 96, y 62).
- **Tucked:** a wide duvet pulled up to her chin, in front of her. Its top edge is a gentle arch: highest at y = `top` in the middle (default 88, just below the yawn's open mouth, whose lowest point is at about y 82), about 105 where it crosses her outline at x ±118, rounding over soft shoulders at x ±170..±190. A folded-over band 24 deep runs along the top. The sides fall to a scalloped hem at y 243..282, about 95 beyond her disc on each side; the corner on the facing side droops lowest. It does not follow her outline.
- **Lining up the tucked blanket:** use the moon's own transform and draw it right after her: `<g transform="translate(moonCX moonCY) scale(s)">${blanket('tucked')}</g>`. `top` moves the whole duvet up or down; never set it above 88 with the `yawn` mood. At page 7's moon scale (1.3–1.5) it is 560–650 wide, so it runs off both page edges as a bed across the bottom of the page. At page 8's 0.4–0.45 it is about 175–195 wide.

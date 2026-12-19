# Style guide: In de tuin van opa

**Status:** approved. The human pre-approved every stage of this redraw; the decisions below were made by the illustrator on 2026-10-28 and stand unless the human changes them. Open points that would normally be questions are listed under "Decisions taken for the human".

Style sample: `characters/style-sample.svg` (generator `generators/style-sample.mjs`). Shared drawing helpers: `generators/crayon.mjs`. Palette: `generators/palette.mjs` (generators use its names, never loose hex values).

## Intent
A sunny, safe summer garden seen through a child's crayon box. The child (ages 3–6) should feel the patience and the reward of growing something with grandpa: a tiny seed, rain, sun, and then a flower bigger than grandpa. The art looks like wax crayon and coloured pencil on warm white paper (visible strokes, paper tooth showing through the wax, a wobbly crayon outline), but it is drawn to a professional standard: built shapes, one light direction, clear values, and characters that stay on model. It is deliberately different from the other two books: the fox book is flat and outline-free, the moon book is soft watercolour; this one has outlines and visible strokes.

## Influences
- Contemporary crayon-and-pencil picture books: real wax texture over carefully constructed shapes, bright local colour, a dark crayon outline that is heavier on the shadow side.
- Children's own garden drawings: the sun with rays in the corner, a picket fence, a big flower, sky scribbled in level strokes. We borrow the motifs and the honesty of the marks, not the clumsiness of the construction.
- Mid-century coloured-pencil book illustration: hatched shadows rather than smooth gradients; colour built up in layers of strokes.

## Palette

All values are in `generators/palette.mjs`. Every material has a base, a shade (cooler, shifted towards teal, violet or plum, never just darker), sometimes a light (warmer, paler), and a line colour for its outline.

| Role | Hex | Used for |
| --- | --- | --- |
| Paper (instead of white) | `#fff8ea` | page ground, wax specks, eye glints |
| Accent (focal point): petal | `#ffc21f` / shade `#ee8526` / light `#ffe77e` / line `#cf5f22` | sunflower petals: the most saturated colour in the book, reserved for the sunflower (and the sun, slightly paler) |
| Sunflower disk | `#7d4b27` / shade `#4b2d33` / light `#b07a3c`; seeds `#3d2730`, seed stripes `#efe2c4` | disk, seeds, the seed on pages 2–4 |
| Base 1: grass | `#8ecb5c` / shade `#3f9670` / light `#c8ea8c` / line `#3a7a5e` | lawn, grass tufts |
| Base 2: leaf | `#5daa48` / shade `#2e7566` / light `#a9d86a` / line `#2a5f52` | stems, leaves, sprouts (darker and bluer than the grass so plants read against it) |
| Soil | `#a8683e` / shade `#684159` / light `#cf9a62` / line `#53344a`; deep sand `#efd8aa` / `#c9a68c` | beds, mounds, cross-sections (sand is the light lower layer behind bottom text) |
| Wood | `#e8bf86` / shade `#b48070` / light `#f8e2b4` / line `#8c5e52` | fence, gate, bench |
| Sky | `#d4ebf7`, horizon `#eef6ee`, strokes `#a8d3ef`; deeper `#9ccbec` only outside text zones | sky gradient (light at the top where text sits) |
| Sun | `#ffd45c` / shade `#f7a93c` / light `#fff1b0` | the sun and its rays |
| Rain key | sky `#d8dfe7`; cloud `#c3c8d6` / shade `#8d90ab` / light `#e6e9f0` / line `#6f7192`; drops `#3d7ab8` | page 3 |
| Warm key | horizon `#fbeed2` | page 8 (late summer afternoon) |
| Distance | `#bfdfae` / shade `#98c4b2` | far hedge and tree crowns: pale, blue-green, no outline |
| Dark (instead of black) | eyes `#3a2e3f`, brows `#5a3a36`, glasses `#4b3a4f` | features only |
| Contact shadow | `#5b4c86` (hatched, 45–55 % opacity) | under feet, stems, pots, bench legs |
| Red accent | `#d1495b` | grandpa's hat band; ties in with the red "big" words |
| Blue accent | `#3d7ab8` | rain, the little bird; ties in with the blue sound words |

Characters (full lists in `palette.mjs`):
- **Child:** skin `#f8c9a2` / `#df8f86` / `#ffe4c8` / line `#b65f5c`, cheeks `#f2827c`; hair `#6e4428` / `#45293a` / `#a26e3f` / `#38222f`; t-shirt `#4ea2dc` with cream stripes `#fff3dc`, shade `#3266a6`, line `#2a4f88`; shorts denim `#3f6fa8` / `#2b4479` / `#78a3d4` / `#223459`; rubber boots `#d9465a` / `#9b2f5a` / `#f2848a` / `#74243f`; mouth `#a8364d`, tongue `#ef8a8a`.
- **Grandpa:** the same skin, nose `#e9897a`; white hair, brows and moustache `#f6f1e7` / `#bdb8d2` / line `#8f89a8`; straw hat `#f2d27e` / `#c99456` / `#fbecb6` / `#9b6a3e` with a red `#d1495b` band; shirt `#e8663d` / `#a9404f` / `#f59a6a` / `#80303f`; dungarees in the child's denim; boots `#7a4a2e` / `#4a2c36` / `#3a2129`; round glasses `#4b3a4f`.
- **Bird (page 8):** `#3d7ab8` / `#2a4f88` / line `#223459`, cream breast `#fff3dc`, beak `#4b3a4f`.

**App colours (approved, applied in `book.ts` and `book.css`):**
- backdrop `radial-gradient(ellipse at 50% 30%, #eef6ee, #8ecb5c 85%)` (horizon to grass; replaces `#dff3d4` → `#9fd08a`, which is close but not in the palette);
- endpaper `#ffd45c` (the sun; replaces `#ffd166`, nearly the same);
- back cover `#5daa48` (leaf green; replaces `#5d9c59`, which is greyer);
- `:host` background `#fff8ea` (the paper; replaces `#fffdf6`, so the page edge and the art's paper are the same colour).

## Light
- **Direction:** upper left, about 50° above the horizon. Shadows sit on the lower right of every form; contact and cast shadows fall slightly to the right.
- **Time of day and colour of the light:** a clear summer late morning. The light is warm (the sun `#ffd45c`, light strokes in each material's warm light colour).
- **Shadow colour and temperature:** cool. Each material has its own shade colour shifted towards teal (greens), violet-plum (soil, wood, boots, disk) or blue (shirt, denim). Contact shadows are violet `#5b4c86`.
- **Exceptions:**
  - Page 3 (rain): overcast. The sky is `#d8dfe7`, there is no sun, the light strokes are left out (`light: null`), shade opacity drops to about 0.4 and contact shadows to 0.3. The light still comes from the upper left, only softer.
  - Page 4 (sun, under the ground): the sun is in the upper left of the page and the seed in the soil gets a soft warm glow (`#ffd45c` at low opacity, blurred) to show it is getting warm.
  - Page 8: late afternoon; the horizon warms to `#fbeed2`, and shadows are a little longer to the right. The palette does not change.

## Shading model
**Textured, hatched cel shading**, built by `Crayon.form()` in `crayon.mjs`. Per form:
1. **Base:** the material's base colour, solid.
2. **Texture strokes:** pencil strokes in the shade colour over the whole form at 25–45 % (`tex` strokes), so the stroke direction is always visible.
3. **Light:** on the upper left, strokes in the light colour, inside a soft crescent made from the form minus a blurred copy of itself shifted towards the shadow (`lightDepth` 8–18). Only on forms that are big enough to show it.
4. **Shadow:** on the lower right, a soft crescent (the form minus a blurred copy shifted towards the light, `depth` 4–16) filled with the shade colour at about 0.5 plus dense shade strokes. The crescent follows the contour, so shading never looks pasted on.
5. **Outline:** see below.

Rules:
- Strokes all run at **-58°** (from lower left to upper right) at one scale, everywhere. Only the sky uses nearly level strokes (-9°), because diagonal blue strokes read as rain.
- Strokes are white patterns used as masks (`strokes('tex' | 'light' | 'shade' | 'sparse' | 'sky')`), so one pattern serves every colour. Do not create per-colour patterns (the first sample went over the size budget that way).
- No smooth gradients on characters or objects. Gradients are only for the sky and the glow on page 4.
- Contact shadows: `contact()`, a hatched violet lens with a soft blur underneath.
- Ambient occlusion: a band of shade strokes where things stand in the grass (fence posts, the bench, the gate).
- A group of similar parts (all petals of one ring, a tuft of grass blades) is one multi-part form, so each part gets its own crescent at a fraction of the size.

## Edges and lines
- **Outlines: yes**, the book's signature. Each material has its own line colour (a dark, cooler version of itself), never black and never one colour for everything.
- **Weight varies with the light:** 0.8 × `lw` on the lit side, 1.7 × `lw` on the shadow side (the heavy part is masked to the shadow crescent). `lw` is 2.4–2.6 for characters and focal objects at scale 1, 1.8–2.2 for midground scenery (fence, soil), and **no outline** for the far plane and the sky.
- Interior lines (leaf veins, ear, fingers, folds) are `Crayon.line()` strokes, 1.6–2.4 wide, in the line or shade colour, often at 0.7 opacity.
- Faces: eyes are solid `#3a2e3f` ovals (never circles) with one paper-coloured glint on the upper left, towards the light. Brows are short `#5a3a36` strokes. Mouths are filled shapes in `#a8364d` (open) or a line in the same colour (closed). Cheeks are soft `#f2827c` blush shapes at 0.55. Features go through the character's crayon filter, but with the finer character settings so they stay crisp.

## Texture
Three parts, the same on every page:
- **Wax filter** `waxFilter()` on every drawn group: a small hand wobble on the edges (`wobble` 2.6 for scenery, 1.6 for characters) plus paper-coloured specks where the wax skipped the paper tooth (`tooth` 0.5 for scenery, 0.4 for characters). The specks are drawn in the paper colour, not as holes, so a form never shows what lies behind it. The speck noise is stretched (base frequency `0.62 0.3`) so the specks follow the stroke direction. Characters drawn around their own origin get their own filter with a `region` in local units.
- **Pencil strokes** (see the shading model), at one scale.
- **Paper tooth** `paper()`: the last element of the `texture` layer, opacity 0.14.

Scale: place characters at 0.8–1.3. For close-ups (page 2's hands), draw the forms at their real size on the page instead of scaling a small pose up beyond about 1.4, or the strokes and specks get visibly coarser than on the other pages.

## Shape language
- **Round, soft and a little lumpy:** heads, cheeks, the sunflower disk, soil mounds, hedges. Use `roundForm`, `smooth`, `tube`, `leaf` and `heartLeaf` from `crayon.mjs`; no `<circle>`/`<ellipse>`/`<rect>` for anything organic.
- **Pointed accents:** petals, leaf tips, grass blades, sun rays and the child's cowlick all taper to a point.
- **Straights:** only the made things: fence pickets (with pointed tops), rails, the gate, the bench, and grandpa's dungaree bib. Even these lean and vary a little.
- **Motifs:** the sunflower's radiating ring (echoed in the sun's rays in the corner of the sky) and the picket-fence rhythm. Sunflower leaves are heart-shaped and droop at the tip (`heartLeaf`).
- Repeats vary: pickets differ in height, lean and width; petals in length, width and bend; tufts in height.

## Characters

| Character | Proportions | Identifying shapes | Colours | Sheet |
| --- | --- | --- | --- | --- |
| Het kind (the narrator) | About 2.6 heads tall: 270 units from feet to the top of the hair at scale 1, head about 105 | Big round head with a brown tousled cap of hair, a pointed fringe and **one cowlick curl** on top; blue t-shirt with cream stripes; denim shorts; red rubber boots. Gender-neutral: no bows, no lashes, no skirt; short, neutral hair | child colours above | characters/child.svg |
| Grandpa | About 1.6 × the child: 430 units including the hat at scale 1; head about one fifth of his height; a comfortable round belly | **Wide straw hat with a red band**; big white moustache; round glasses; rosy round nose; white tufts of hair at the sides; orange-red shirt with rolled-up sleeves; denim dungarees with a bib pocket; brown boots; big hands | grandpa colours above | characters/grandpa.svg |
| De zonnebloem (growth stages) | Seed about 6 × 11 at scale 1 (draw larger on close-ups). Sprout about 40 tall; small plant about 90; medium about 180; large about 300 with a closed bud; the bloom taller than grandpa (about 480–520, head about 210 across including petals); the seed head drooping, about 160 across | Striped teardrop seed; a sprout with a hooked stem and two oval seed leaves; heart-shaped drooping leaves on a straight stem; a two-ring petal crown (orange back ring, yellow front ring) around a dark spiral-seeded disk; the seed head with wilted petals and visible striped seeds | sunflower, leaf and disk colours | characters/sunflower.svg |
| Vogeltje (page 8 only) | Small: about a tenth of grandpa's height | Round body, short tail, small dark beak, blue back and cap, cream breast | bird colours | characters/bird.svg (small sheet before page 8) |

Expressions to plan per sheet (each changes eyes, brows, mouth and head tilt together):
- **Child:** happy (open smile), wonder (looking up, brows raised, open mouth, as in the sample), concentrating (tongue just visible, eyes down), delighted pointing (big smile, eyes squeezed into arcs).
- **Grandpa:** warm smile (moustache lifted, eyes crinkled behind the glasses), proud/looking up, chewing contentedly (page 8).
- **Poses needed:** child walking (p1), crouching with one hand reaching down (p2, hand only), pointing (p5), standing looking up (p7, cover), sitting on the bench eating (p8). Grandpa waving at the gate (p1), standing looking up (p7, cover), sitting on the bench (p8).

The style sample's child is the starting point for the child's sheet (construction and colours); the sheet may refine it but not change its identifying shapes.

## Environments
- **Grandpa's garden:** a picket fence with a little gate (`wood`), a lawn (`grass`), dug soil beds, a far hedge and tree crowns in the distance colours with no outline. Sky light blue, sun with rays in a top corner (cropped by the page edge, no face). No house: the description does not mention one, so the fence and the garden behind it carry page 1.
- **Soil cross-section (pages 3 and 4):** the same mound seen from the side, cut open to show the seed in a small pocket of soil: a dark topsoil band (`soil`) with the seed, a lighter band below, and light sand `#efd8aa` at the bottom where the text sits. Small crumbs and a few pebbles in `soilShade`, no worms or other animals.
- **The bench (page 8):** a simple wooden garden bench (`wood`), in the same garden.
- Detail is densest at the focal point (the sunflower, the hands, the seed). The far hedge has no detail; grass is a plane of strokes with blades only in foreground tufts.

## Composition
- **Text zones** (Patrick Hand at 8.2cqw is about 49 canvas units, line height about 59; text starts 42 units from the edge):
  - **Top** (pages 1, 2, 5, 6, 7, 8): y 40–260; on page 6 (three or four lines) y 40–300.
  - **Bottom** (pages 3, 4): y 600–760.
  - **Cover:** the HTML title sits at the top, y 40–300.
  - Inside a zone: only sky, the sun's edge, sand or the lawn, with no faces, petals, leaves or action. The background there must keep a **relative luminance of at least 0.7** (about `#d4ebf7` or lighter), so the dark text keeps more than 7:1 and the blue and red words keep 3:1 (they are large text). The deep sky `#9ccbec` and the grass `#8ecb5c` are too dark for the coloured words: keep them out of text zones.
- **Camera plan:**
  - Cover, medium-wide: grandpa and the child (small, lower half) beside the full-bloom sunflower, the fence behind; the flower head below the title zone. It must read at shelf size: yellow ring on light sky.
  - Page 1, wide: the fence and the gate across the page; grandpa behind the gate waving, the child walking in from the left towards him (moving right, into the book).
  - Page 2, close-up: the soil fills the lower two thirds; two hands from the top/sides lay the seed in a small hole.
  - Page 3, medium-close: the mound in cross-section, a grey cloud above, rain falling on it; text on the sand at the bottom.
  - Page 4, medium-close: the same mound and camera as page 3, now with the sun in the upper left and the seed warm under the ground.
  - Page 5, medium: the child (lower left third) pointing happily at a small sprout in the mound (right third).
  - Page 6, medium-wide: three plants side by side in the bed, small, bigger and bigger, growing from left to right towards the page turn; the tallest stays below y 300.
  - Page 7, tall and low-angle: the sunflower towers up the right side, taller than grandpa; grandpa and the child small at its foot, looking up. The flower head sits just below the text zone (head top about y 280).
  - Page 8, medium: grandpa and the child side by side on the bench eating seeds, the seed head between them, the bird watching from the bench end or the ground.
- **Facing pages:** 2|3 (close-up hands left, cross-section right: same soil colour, soil line at a similar height so the spread reads as one garden bed); 4|5 (the sun on page 4 in the upper left, the child on page 5 lower left facing right, so the spread reads left to right); 6|7 (one ground line at about y 640 across both; the three plants grow towards the spine and page 7's giant continues the series).
- Characters face or move right (towards the page turn). On page 7 the flower stands on the right, so grandpa and the child face right and look up; on page 8 they sit facing the viewer, turned slightly towards each other.

## Animation
Optional, subtle, inside the SVG `<style>` with the reduced-motion opt-out (the old `.fall`, `.grow` and `.nod` classes in `book.css` only worked on inline SVG):
- page 3: a few raindrops fall (translate down about 60 units over 1.4 s, staggered);
- no nodding sunflower (cover and page 7): its head is built from textured, masked forms, and re-rendering them every frame made the shelf lag and flicker in desktop Chrome. Animate only small, simple shapes;
- the sun's rays may turn very slowly (one full turn over 120 s) on pages where the sun is visible.
Nothing moves inside a text zone.

## Do and don't
- Do build everything with `Crayon.form()` and the shapes in `crayon.mjs`; keep strokes at -58° (sky -9°) and one scale.
- Do keep the sunflower the most saturated thing on every page it appears on; the straw hat and the sun stay paler.
- Do give every form a lower-right shadow crescent and a heavier outline on that side, and everything on the ground a hatched contact shadow.
- Do keep text zones light (luminance ≥ 0.7) and empty.
- Don't use black, pure white, smooth gradients on objects, or `<circle>`/`<ellipse>` for organic forms.
- Don't draw diagonal blue strokes in the sky (they read as rain), and don't outline the far plane.
- Don't give the sun or the cloud a face: only the people and the bird have faces.
- Don't let a stroke or speck texture be visibly coarser on one object than on the rest of the page (respect the 0.8–1.3 scale range).
- Keep each file under 150 KB: one multi-part form for repeated parts, shared stroke masks, no per-colour patterns. The sample is about 130 KB, so pages with many forms should shade only what is big enough to show it (`light: null`, `texOpacity` 0 on tiny parts).

## Decisions taken for the human
- **"Twee handen" (page 2):** read as one of grandpa's hands and one of the child's ("We stoppen een zaadje"): grandpa's big hand with an orange-red cuff steadies the soil, the child's small hand with a striped cuff drops the seed.
- **The seed is visible on pages 3 and 4** through a cross-section of the mound, so "het bergje aarde met het zaadje" and "onder de grond" are both shown with the same device.
- **No faces on the sun or the cloud** (the old art had a sun face). Only the people and the bird are characters.
- **No house on page 1:** the description mentions only the gate of the garden.
- **The bird on page 8** comes from `page-08.ts`'s description ("Een vogeltje kijkt mee"). It gets a small sheet before page 8.
- **The child** keeps the old art's brown hair with a curl, but loses the yellow shirt (it competed with the sunflower) for a blue striped t-shirt, denim shorts and red boots. Grandpa keeps the straw hat, glasses and white moustache, but his shirt changes from green (lost against the garden) to orange-red, with denim dungarees.
- **App colours:** applied in `book.ts` and `book.css`.

## Fonts
Patrick Hand stays (self-hosted). Text `#3a3a4a`, sound words `#3d7ab8`, "big" words `#d1495b`, all directly on the art with no card, which is why the text zones must stay light (see Composition).

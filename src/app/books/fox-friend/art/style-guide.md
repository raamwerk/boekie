# Style guide: Vos zoekt een vriendje

**Status:** approved by the human on 2026-10-27 (style sample: `characters/style-sample.svg`); character sheets approved on 2026-10-27. App colours and the font change approved on 2026-10-27.

## Intent
A quiet, sunlit beech wood that feels safe and soft, with one small orange fox in it. The child should feel Fox's smallness and loneliness through the space around him (tall trunks, open haze), never through anything dark or scary. The story's arc is carried by the light: clear warm morning on pages 1–5, a cooler violet dusk on page 6, and a glowing amber sunset on page 8 when Fox has a friend.

## Influences
- Mid-century European picture-book forests (1950s–60s gouache and screen-print): tall simplified trunks, flat colour shapes, a limited, slightly muted palette.
- Contemporary "textured flat" vector illustration: clean built shapes, one-step cel shadows, and a fine paper grain over everything to take the digital edge off.
- Atmospheric landscape painting: depth through haze, not line. Distant things dissolve into the light colour of the sky.

## Palette

| Role | Hex | Used for |
| --- | --- | --- |
| Base 1: fox orange | `#e2702c` | Fox's fur (the most saturated colour in the book: reserved for Fox) |
| Base 1 shadow | `#b0493c` | Fox's shadow crescents, far ear, far legs (redder and cooler, not just darker) |
| Base 1 light | `#f6a25a` | Light catching the top of Fox's head and tail |
| Base 2: leaf green | `#87a07a` | Leaves, bushes |
| Base 2 shadow | `#5e7e74` | Leaf and bush shadows, flower stems (shifted towards teal) |
| Base 2 light | `#a3b885` | Sunlit leaf clusters |
| Bark (mid plane) | `#b3a496` / shadow `#958590`, bark marks `#7d6b72` | Mid-distance beech trunks, shadow side shifted towards violet |
| Bark (foreground) | `#8a7466` → `#6e5b5a` → `#433848` | Framing trunk, branches |
| Ground | `#bdb67e` → `#9c9a64`, light `#d8cd92`, shade `#8e9468`, foreground `#7f8a60` → `#5f7458` | Forest floor, sunlit path and dapples, darker foreground band |
| Fallen leaves | `#c9a76a` | A few small leaves on the floor (muted, never competing with Fox) |
| Grass | `#4f6f5c`, light `#7d9a6a`, alt `#5d7d64` | Foreground ferns and tufts (dark), distant tufts (light) |
| Cream | `#f6e8d2` / shadow `#cdb9bf` | Fox's muzzle, bib and tail tip (shadow shifted towards lilac) |
| Accent (secondary) | rose `#e48f8a` / `#b5677a`, butter `#f1cf6e` / `#c99a5e`, butter-flower centre `#d98a4a` | Flowers. Small spots only; never larger than Fox's head |
| Dark (instead of black) | `#2e2a38`, fur dark `#3d2b35` | Eyes, nose, socks, ear tips |
| Light (instead of white) | `#fbf4e6` | Eye highlights only |
| Background / distance | sky `#f5ead0` → `#f2e7ca` → `#e6e2c4`, haze `#f3e8cc`, sunlight `#fff3d4`, far foliage `#cdd4bb` / `#bcc6b4`, far trunks `#b9bba3` / `#a9ae9d` | Sky, haze, far forest |
| Shadow tint | `#5b4f7a` (multiply, 30–40 %), contact shadow `#3a3350` | Ambient occlusion, contact and cast shadows |

Other characters (fixed on their approved model sheets): Hedgehog `#8a6f5e` spines with `#5c4a58` shadow and a `#e9d3b8` face; Bird `#5f8fb0` with a `#f1cf6e` breast; Hare sandy `#d6ae80` with `#a67c6c` shadow and `#e8c99c` light, cream `#f8ecd8`/`#d3bfc0`, ear insides and paw pads `#eab7a8`/`#c08a8a`. All are less saturated than Fox's orange, so Fox stays the focal colour; Hare is warm and soft so the pair harmonises on page 8.

**App colours (approved, applied in `book.ts`):** backdrop `#f5ead0`, endpaper `#87a07a`, back cover `#e2702c`.

## Light
- **Direction:** upper right, about 45°. Shadow crescents sit on the lower-left side of every form, and cast and contact shadows fall slightly to the left.
- **Time of day and colour of the light:** pages 1–5 and 7: late morning, warm, pale cream-gold (`#fff3d4` glow from the upper right corner, haze `#f3e8cc`).
- **Shadow colour and temperature:** cool violet. On characters: a dedicated hue-shifted shadow colour per material (orange → `#b0493c`, cream → `#cdb9bf`). Ambient occlusion and cast shadows: `#5b4f7a` with multiply at 30–40 %.
- **Exceptions:**
  - Page 6 (sad): dusk. The sky shifts to `#c9c2d6` → `#e6d9cf`, haze to lilac `#d9d0dc`, and the overall key drops one value step. There are no sun shafts. Fox keeps his orange but in shadow-heavy shading (larger crescents), the only warm thing on the page.
  - Page 8 (happy ending): sunset from the right, low. Sky `#f6c98a` → `#f2a56b` near the horizon, haze `#f7d7a8`, and a stronger rim of `#f6a25a` on the right-facing edges of Fox and Hare. Long cast shadows to the left in `#5b4f7a`.

## Shading model
**Flat with cel shadows, plus soft gradients for atmosphere, plus one paper grain.**
- Each form has two tones (base plus one shadow crescent), with an optional small third tone (light) on the top-right of heads and tails only.
- The shadow crescent is built from the form itself: the part of the shape not covered by a copy of itself shifted towards the light (`d="<shape> <shape shifted +dx,-dy>"`, `fill-rule="evenodd"`, clipped to the shape). It follows the contour exactly, so shading never looks pasted on. Typical shift: head (4, −7), body (3, −8), tail (5, −11), legs (5, −1). Put the `clip-path` on a wrapping `<g>`, never on the shifted `<use>` itself: a clip on the shifted element moves with it and clips nothing. The forest helpers in `generators/cover.mjs` (`trunk()`, `foliage()`) have this right; copy them from there, not from `style-sample.mjs`, whose trunks show a stray shade strip because of this bug.
- The cream areas get their own crescent in cream shadow, clipped to the cream shape and drawn after the orange crescent, so there is never a red line under white fur.
- Gradients are used only for sky, haze, ground and the fading of trunks into the haze, always `gradientUnits="userSpaceOnUse"`. No gradients on characters (they look plastic).
- Ambient occlusion is a few multiply shapes in `#5b4f7a` (under the jaw, where trunks meet the ground). Every character gets a soft contact shadow: a lens-shaped path with a radial gradient fill, offset slightly left.

## Edges and lines
No outlines. Edges come from value and hue contrast only: orange against pale haze, a darker crescent on the shadow side, and dark socks and ear tips. The only drawn strokes are tiny facial lines (brow, mouth, blush), 1.6–3 units wide with round caps, in the fur-shadow or fur-dark colour, never black. Do not use an offset light copy as a "rim": it reads as an outline (this was tried and rejected in the sample).

## Texture
One paper grain over the whole picture: an `feTurbulence` fractal-noise tile (baseFrequency 0.7, 2 octaves, 200×200 pattern, stitched), coloured `#3d334f`-ish via a colour matrix, laid over everything as a `<rect>` with multiply at 22 % opacity. It is the only element of the `texture` layer, the last layer in the file (so the silhouette render stays clean). Same tile, scale and strength on every page. No other textures.

## Shape language
- **Nature:** tall, almost-straight verticals (beech trunks) with a slight lean and a root flare, against low, horizontal masses (bushes, ground, path). Leaves are pointed ellipses, never circles. Bushes are many-lobed masses with flat bottoms.
- **Characters:** soft and rounded with a few sharp accents. Fox's ears, nose tip and tail tip are pointed, while his head, body and cheeks are round. Big head, small dark paws.
- **Recurring motifs:** the cream-tipped tail curve (an S that ends in a point), and the vertical trunk rhythm with a light gap where the focal point sits.
- No `<circle>`/`<ellipse>` for anything organic. Repeated items (trunks, bushes, flowers, tufts) are generated per instance with different sizes, leans and seeds.

## Characters

| Character | Proportions (head:body) | Identifying shapes | Colours | Sheet |
| --- | --- | --- | --- | --- |
| Fox | 1 : 1.3 (head as wide as the torso is long, minus the tail); about 2.3 heads tall to the ear tips | Big pointed ears with dark tips; cream mask from nose to cheek ruff (two soft tufts); cream bib; dark "socks"; big S-curved tail with a pointed cream tip | `#e2702c`, `#b0493c`, `#f6a25a`, cream `#f6e8d2`/`#cdb9bf`, darks `#3d2b35`/`#2e2a38` | characters/fox.svg |
| Hedgehog | 1 : 1 (head part of a round body) | Dome of spines as layered pointed tufts (not a zigzag edge); small pointed snout; tiny feet | `#8a6f5e`, `#5c4a58`, face `#e9d3b8` | characters/hedgehog.svg |
| Bird | 1 : 1.2 | Teardrop body, short pointed beak, wing built from layered feather groups (lighter coverts, darker flight feathers, tapering primaries that separate at the tips), forked tail | `#5f8fb0`, shadow `#46708f`, breast `#f1cf6e` | characters/bird.svg |
| Hare | 1 : 1.1 (toddler proportions), ears nearly one head long | One upright ear and one folded over, both with pink insides; big round head with a cream blaze and muzzle, two little teeth and soft cheek tufts; zigzag cream chest tuft and belly; cotton tail; big soft hind feet with cream soles | `#d6ae80`, `#a67c6c`, `#e8c99c`, cream `#f8ecd8`/`#d3bfc0`, pink `#eab7a8`/`#c08a8a` | characters/hare.svg |

Approved additions from the model sheets:
- **Hedgehog:** light spines `#ad8f78`, lit spine tips `#d8bf9e`, face shadow `#c7adab`, belly shadow `#a98f92`.
- **Bird:** beak and legs dark `#3d2b35` (beak top `#5c4a58`), open-beak mouth rose `#b5677a`, blush `#e48f8a`.
- **Hare:** redesign "round and soft", approved on 2026-12-29; it replaces the design approved on 2026-10-27. Rose nose `#b5677a`, open mouth `#7d3f52` with tongue and blush `#e48f8a`, no dark ear tips. Eyes have a second, smaller highlight at the lower left.
- **Fox:** the sad expression stays gentle. Page 7 (turning towards Hare) uses `pose-sit-sad` with `expression-hopeful`. Any approved pose may be combined with any approved expression via `foxPose()` in `generators/fox.mjs`.

Eyes are dark almond shapes with one small `#fbf4e6` highlight on the upper right (towards the light). Fox is drawn at about 1.2× the sample's base scale on medium shots; other characters keep their real relative size (Bird much smaller, Hare about Fox's height including ears).

## Environments
- **Forest (pages 1, 2, 4, 5, 7):** layered beech trunks. Far trunks `#b9bba3` fade almost completely into the haze above y 250; mid trunks `#b3a496` with beech-bark marks; a dark framing trunk or ferns at one edge. Undergrowth bushes on the horizon (y about 560–620), a sunlit forest floor with a worn path, small flowers, a few fallen leaves.
- **Big tree (page 2):** one near trunk, much wider than the others (80–120 units), with a low branch and leaf sprays. Its crown stays out of frame or fades into the haze, so the text zone stays calm.
- **Big grey stone (page 3):** a built boulder shape (flatter base, rounder top-right), `#a9a9a3` with shadow `#7e7a8c` and a little moss `#87a07a` on top. It is the largest dark-ish mass on the page after the fox.
- **Tree stump (page 6):** cut top as a slightly tilted ellipse-like path with rings in `#c9b49a`, bark `#8a7466`/`#564553`. Dusk key.
- **Meadow (page 8):** the trees open up. Rose and butter flowers in clusters, longer grass, low sun on the right.
- Detail is densest around the focal character and drops off with distance. The far plane has no detail at all.

## Composition
- **Text zone:** top of every page, y 40–250 (the text card covers about x 42–558). Only sky, haze and the faded upper parts of trunks may sit there. No faces, leaves, flowers or action above y 260. Keep the contrast there within one value step.
- **Camera plan:**
  1. wide (Fox small among tall trunks: loneliness);
  2. medium, low angle up the big tree;
  3. medium (Fox and stone side by side);
  4. medium-close (Fox and Hedgehog, the "Au!" moment);
  5. wide, vertical (Bird high up, Fox small below looking up);
  6. close (Fox on the stump, dusk);
  7. medium (Hare enters from the right, Fox turns);
  8. wide (meadow, both playing, sunset).
- **Facing pages:** 2|3 (tree and stone: matching horizon at about y 600, Fox facing right on both); 4|5 (Hedgehog and Bird: a shared morning key); 6|7 (dusk turning warm: page 7 starts the warm return, Hare comes from the right edge, away from the spine).
- Fox faces or moves right (towards the page turn) except on page 6, where he faces left/down (hesitating).

## Animation
Subtle only, with the reduced-motion block: the leaf sprays sway ±1.5° over 6 s; Fox blinks (eyes scale to 10 % for 150 ms every 7 s). The sun shafts are static. Nothing moves in the text zone.

## Do and don't
- Do: build every organic shape as a path; use the evenodd shadow crescent for all character shading; keep Fox the most saturated thing on every page; fade everything distant into the haze colour; give every character and trunk a contact shadow.
- Do: keep Fox's construction from his model sheet (head shape, mask line, two cheek tufts, socks, tail) identical on every page.
- Don't: use outlines, pure black or pure white, or primitives for heads, bodies, leaves, bushes or trees.
- Don't: put lollipop or cloud-shaped tree crowns in the scene; the forest is trunks plus undergrowth.
- Don't: use "rim light" offset copies (they read as outlines), or stripes of highlight along the back.
- Don't: use a second texture, or the grain at a different scale or strength.

## Fonts
**Nunito** (body) fits well: rounded terminals and open counters suit the soft shapes and the 3–6 reading age, and it reads well on the cream text card. **Lilita One** (titles) works but is the loudest element in this quieter, atmospheric direction: its heavy, bouncy weight pulls towards a cartoon look. Keep it for the cover title only and set the highlighted words in the text (`<b>`) in Nunito 900 in fox orange `#e2702c` instead. If a new title face is wanted, a softer rounded display face (such as Fredoka, semibold) would match the art better. Approved on 2026-10-27: Lilita One for the cover title only, highlighted words in Nunito 900 fox orange.

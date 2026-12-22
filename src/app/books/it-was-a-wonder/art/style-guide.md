# Style guide: Het was een wonder!

**Status:** approved by the human (style, sample, title font Chewy, app colours).

Style sample: `characters/style-sample.svg` (generator `generators/style-sample.mjs`), page 1: two bears side by side behind a table, facing the reader, spreading sandwiches. Shared drawing helpers: `generators/scribble.mjs`. Palette: `generators/palette.mjs`. Generators use the palette's names, never loose hex values.

## Intent
A loud, silly sing-along book for 2–4-year-olds with the verse on the left page and its illustration on the right: every illustration has to explain its song line in one glance. Each page is a separate scene on its own bright candy colour, with big flat shapes and a fat, wobbly marker line that drifts off the colour, as if a child scribbled the line over neatly cut paper. Underneath the scribble the drawing is careful: whole animals with legs, clear faces, tools and objects shown from the angle that explains what is going on.

## Influences
- Contemporary bold-line children's illustration: flat candy fills, one dark line colour, the line drawn loosely and off-register on purpose.
- Screen-printed picture books of the 1960s and 70s: flat colour layers that do not quite line up with the key line, few colours per page, a strong page colour.
- Toddler board books: front-on animals with big heads and big eyes, one action per page, nothing in the background that needs explaining.

## Palette

All values are in `generators/palette.mjs`. Every material has a base, a **shade** (the flat cel shadow: shifted towards violet, rose or blue, never just darker) and often a **light** (the highlight flicks).

| Role | Hex | Used for |
| --- | --- | --- |
| Dark (instead of black) | `#2a1650` (ink) | every outline, pupils, noses, brows, interior lines |
| Light (instead of white) | `#fff8ea` (cream) | eye whites, glints, jar labels |
| Base 1: bear A, chocolate brown | `#b35a2c` / shade `#874036` / light `#d9844e`; inner ear `#7a3516`; cheeks `#e0685e` | the big bear |
| Base 2: bear B, honey | `#f2b36b` / shade `#d98668` / light `#ffd79a`; inner ear `#d98a3c`; cheeks `#ff8f86` | the small bear |
| Muzzle, belly, paw pads | `#ffe9c7` / shade `#efbfa5` | both bears (the light areas where sticky spread shows on page 4) |
| Mouth, tongue | `#8c1d4f`, `#ff6f91` | open mouths, tongues |
| Accent (focal point) | jam `#e8183c` / light `#ff6b7f` / shade `#b0124a`; chocolate `#6b3320` / light `#a65d3e` / shade `#4a2230` | spreads; jam is the most saturated colour on page 1 |
| Bread | crumb `#fff2a8` / shade `#f3cf7c`; crust `#f7a02b` / shade `#d0702f` | slices (light, so they pop on the table) |
| Steel, handle | `#b8c4f0` / light `#e8ecff` / shade `#8592d6`; handle `#ffb300` / shade `#e07a2a` | knives (later: shears, needles, golf clubs) |
| Furniture | table pink `#ff4f9a` / shade `#d4318a` / light `#ff8ac0`; lilac `#b990ff` / shade `#8a62e0` / light `#dac4ff`; lemon `#ffd84a` / shade `#eea23c` / light `#fff0a0` | table, stools, lids |
| Background / distance | the page colour and its light tint (see below) | wall or sky; no outline, no shading |

### Page colours

Every page has its own candy colour. Per page: the **base** fills the wall or sky, the **light** tint makes one or two big soft shapes cropped by the page edge, the **floor** colour is the ground, and the **contact** colour is used for all shadows on that ground. The bears and sharks keep their own colours on every page; the page colour is chosen so they stand out.

| Page | Song line | Base | Light | Floor / ground | Contact shadow |
| --- | --- | --- | --- | --- | --- |
| 1 | twee beren broodjes smeren | turquoise `#25d3c4` | `#7debdf` | `#16b4b8` | `#0f8a9e` |
| 2 | twee koeien heggen snoeien | lemon `#ffd84a` | `#ffeb94` | `#f4b73a` | `#c98a3e` |
| 3 | twee haaien broekjes naaien | bubblegum `#ff7eb9` | `#ffb3d6` | `#ec5aa0` | `#b93f8c` |
| 4 | twee dassen beren wassen | lilac `#b990ff` | `#d9c2ff` | `#9a6ef0` | `#7150c4` |
| 5 | twee wolven midgetgolfen | tangerine `#ff9a3c` | `#ffc58a` | `#ef7b2f` | `#bb5530` |
| 6 | twee slangen haaien vangen | lime `#a8e64a` | `#d2f59a` | `#7fcc3a` | `#4f9a45` |

Page 1 also uses confetti in `#ff8ac0` and lemon. Each later page gets one or two confetti colours of its own from the palette, never the page's own base colour. Furniture and props on a page avoid that page's base colour (no lilac stool on page 4, no lemon prop on page 2).

**App colours (approved by the human, 2026-12-19):**
- backdrop `radial-gradient(ellipse at 50% 30%, #3d2470, #2a1650 75%)`: the ink colour, so every candy page glows against it;
- endpaper `#ff4f9a` (the candy pink of the table);
- back cover `#25d3c4` (the turquoise of page 1 and the cover);
- `:host` background `#fff8ea` (cream).

## Light
- **Direction:** upper left. Every cel shadow sits on the lower right of its form; contact shadows are shifted a little to the right.
- **Time of day and colour of the light:** bright, even, cheerful daylight on every page. There is no visible light source and no time of day.
- **Shadow colour and temperature:** the material's own shade colour, shifted cooler (towards violet or rose), at full opacity. Contact shadows use the page's contact colour. No deep or dark shadows: a shade is never darker than about two steps below its base.
- **Exceptions:** none. Wet scenes (the tub on page 4) keep the same light.

## Shading model
**Flat with one cel shadow**, made by `Scribble.part(id, points, fill, { shade })`:
1. **Block:** the form's base colour, flat, slightly shrunk (0.95) and shifted away from the outline.
2. **Cel shadow:** one crescent on the lower right inside the block: the block is filled with the shade, and a copy of the block in the base colour is laid over it shifted up and left (`depth`: about 13 % of the form's smaller size, 4–22 units), clipped to the block. So the crescent always follows the form.
3. **Highlight flicks:** big forms (heads, bodies, jars) get one or two short curved strokes in the light colour on the upper left (`light` option). Small parts get none.
4. **Contact shadow:** a flat squashed lens (`contact()`) under everything that stands on something: table and stool legs, feet that stand, jars and the slices of bread. Dangling feet get none.

No gradients, no filters, no blur, no transparency. Cheeks and spots are flat shapes.

## Edges and lines
- **One line colour for everything:** ink `#2a1650`.
- **The line drifts:** the outline of a form is offset from its colour block in a random direction (`off`) and wobbles (±3.5 units), and it is left open or overshoots its start (`gap: 'open' | 'over'`). That offset is the style's signature; keep it on every form except the faces.
- **Widths** (in canvas units, the same at any character scale: characters are drawn through a point mapping, never with a scaled stroke):

| What | Width | Drift (`off`) |
| --- | --- | --- |
| Characters' heads, bodies, legs, arms; table top and apron; big props | 7 | 6–8 (bodies, heads), 4 (limbs) |
| Paws, table and stool legs, ears | 6 | 3–5 |
| Knives, jars, small props | 5 | 2–3 |
| Muzzle, tongue, mouth, pads, eye rims | 3.5–4.5 | 0–3 |
| Interior marks: fingers, toes, fur flicks, brows | 3.5–5 | none |

- Eyes and mouths are drawn **on register** (no drift), so the faces stay sharp and readable.

## Detail level
More detail than the sketch, but only where it explains or delights:
- **Faces:** cream eye whites with an ink rim, a big ink pupil (0.55–0.65 of the eye) with a cream glint on the upper left, brows as fat ink strokes, half-dropped lids for concentration, a muzzle, a rounded-triangle nose with a glint, an open mouth with a tongue or a closed mouth with the tongue poking out, blush cheeks.
- **Bodies:** a two-hair tuft on the head, two or three fur flicks on the body sides, finger lines on the paws, toe beans and a big pad on the soles.
- **Objects:** crust and crumb with a few pores on bread, smear strokes in the spread, a highlight line on steel, labels with a small icon on jars, polka dots on a table, crumbs and a drip where food is.
- **Background:** the page colour, one or two big light shapes cropped by the page edge, 6–10 confetti dots and 3–5 short dashes in the page's light tint. The floor or ground is one flat band with a loose ink line along its top and two or three short marks. No rooms, windows or scenery unless the song line needs them (a hedge, a minigolf course, water).

## Texture
None. The liveliness comes from the drifting line and the wobble, not from grain.

## Shape language
- **Animals are round and lumpy:** built from `blob()` and `tube()` (asymmetric, 7–12 points), heads wider than tall, bodies pear-shaped, limbs tapering towards paws and feet.
- **Made things are straight with rounded corners:** `roundedPoly()` for table tops, aprons, stool seats and tubs. They may lean a little, but their edges stay straight.
- **Recurring motif:** the bread slice with its two lobes at the back, foreshortened when it lies on a table. Every object an animal works on is seen from the angle that shows what happens to it: bread lies flat on the table (seen from slightly above), trousers lie flat or hang on a line, a hedge is cut along its top.
- **Repeats vary** in size, angle and spacing (dots, confetti, crumbs, the two bears' poses).

## Characters

| Character | Proportions | Identifying shapes | Colours | Sheet |
| --- | --- | --- | --- | --- |
| Bear A, the brown bear (pages 1, 4, cover) | Scale 1.0: head about 212 wide and 176 tall; seat to ear tips about 400; seated with dangling legs about 550 from the ear tips to the soles. Head about 40 % of the height | chocolate brown; round ears with dark inner ears; two-hair tuft; cream muzzle, belly and paw pads | bear A colours | one sheet `characters/bears.svg` for both |
| Bear B, the honey bear (pages 1, 4, cover) | **exactly the same size and construction as bear A** | honey; the same ears, tuft, muzzle, belly and pads. Only the colour (and the expression of the moment) tells them apart | bear B colours | together with bear A |
| The sharks (pages 3, 6) | to be designed in sketches | the same pair on both pages; on page 6 they wear the trousers they sew on page 3 | proposal: periwinkle blue-violet with a cream belly, so they stand out on bubblegum (p3) and lime (p6) | characters/sharks.svg |
| Cows, badgers, wolves, snakes (one page each) | the same construction (big head, round body, short legs), drawn in the page generator | cows black and cream; badgers grey with the black-and-cream striped face; wolves blue-grey; snakes striped in two candy colours | chosen per page from the palette, not the page's base colour | none (one page each) |

- **Every animal is whole:** head, body, front legs and hind legs, standing or sitting on something. No floating bodies: the hind legs are always visible, even behind a table (then they dangle under the table top).
- **Legs are clean tubes:** a lower leg tapers into the foot; seated feet show the sole with a cream pad and three toe beans. No extra round shapes on the knees or thighs.
- **Poses must work like the real action.** Spreading: the paw that holds the knife is **exactly the same paw as the one that holds the slice** (`flatPaw()` in the sample: same shape, same orientation, same finger lines), lying on the knife: the handle runs under the fingers, the end of the handle sticks out on the outside of the paw, and the blade reaches forward and lies flat on the bread. Draw the knife first, then the paw over it. Do not build a separate gripping hand. The other paw lies flat on the crust and holds the slice still. Never a fist with the knife pointing down like a dagger. The same goes for the later tools: shears held by both handles, a needle between the fingers, a golf club with both paws at the top of the grip, a net by its handle.
- **Sticky bears (page 4):** they get jam (`#e8183c`) and chocolate (`#6b3320`) blobs and drips on their cream bellies, muzzles and paws, and a few on their fur (jam shows on the honey bear, chocolate and jam on the cream areas of the brown bear). The blobs use the same `part()` with a small drift and a highlight flick.
- **Expressions:** brows, lids, pupils and mouth change together. Planned: concentrating (lids dropped a third, brows knitted, eyes on the work, tongue poking out of the corner: bear A in the sample), delighted (high round brows, big pupils, wide open mouth with tongue: bear B in the sample), surprised (round eyes, small round mouth: page 4, page 6), giggling (eyes as arcs, open mouth).
- Front-on with a small turn towards the action (face features shift 6–10 units towards it). Never flip a finished pose with a negative scale: the pose functions take `turn` and draw the shadow on the lower right anyway.

## Environments
Separate scenes, one per page, each in its own page colour (see the table). The only setting each page gets is what the song line needs:
- page 1: a long pink table seen from the reader's side, two identical lilac stools, a jar of jam and a jar of chocolate spread on the front corners;
- page 2: a hedge (greens from the palette, to be added to `palette.mjs` with the page) and garden shears;
- page 3: needle and thread, perhaps a sewing machine, the small trousers;
- page 4: a tub with soap bubbles, sponge or brush;
- page 5: a minigolf lane with a hole and flag;
- page 6: fishing nets.

## Composition
- **Text pages (`text-NN.svg`, left of `page-NN.svg`).** The verse is HTML in ink (`pages/verse.ts`), centred, about x 30–570 and y 150–650. The art is only a calm background: the scene of the facing page continues over the fold (shapes, colours and the ground line meet at its left edge), without objects, characters or animation. Keep the text zone even in value and free of confetti, ink lines and marks; a few confetti dots may sit near the edges.
- **No text on the art pages.** Every illustration uses the full canvas. Keep the focal action (the tool on the object) between y 380 and 640, never in a corner.
- **Cover:** the HTML title "Het was een wonder!" sits at the top, about y 40–260 (the top third), on the page colour and one big light shape: no faces, confetti or action in that zone. The bears (and perhaps the sharks) sit in the lower two thirds. Title: **Chewy** (approved by the human; self-hosted via `@fontsource/chewy`), cream `#fff8ea` letters with a fat aubergine ink `#2a1650` outline (`paint-order: stroke`, about 1.2cqw), slightly tilted (−3°).
- **Camera plan:**
  - page 1, medium, front-on (the sample): the reader sits across the table; the two bears sit side by side behind it on two stools, facing the reader, their slices lying flat on the table in front of them, their legs dangling under the table top;
  - page 2, wide: the hedge across the page, the cows standing on either end;
  - page 3, medium-close: the sharks and the trousers large;
  - page 4, medium: the tub in the middle with both bears in it, a badger scrubbing on either side;
  - page 5, wide and low: the minigolf lane leading from the front to the flag;
  - page 6, medium-wide: the nets swooping over the sharks.
- **Facing pages:** 2|3 (lemon | bubblegum) and 4|5 (lilac | tangerine). Keep the floor or ground line at about y 650–670 on both pages of a spread, and keep each page's action away from the spine.
- **Depth:** three planes on every page: the page colour with its light shapes (far), the furniture and props (middle, in the `midground` layer), the animals and the objects they work on (front, in `subject`).

## Animation
Lively: the action of each page moves back and forth, in the SVG's `<style>`, baked by `pnpm art bake`.
- **Main motion:** the arm that holds the tool (knife, shears, needle, sponge or brush, golf club, net), with the tool and paw, rotates around the shoulder: ±4–6°, 0.8–1.0 s, `ease-in-out infinite alternate`. The second animal of the pair does the same with a half-period delay (`-0.45s`), so the two alternate. In the sample: `.spread` on both knife arms, `.late` on the second (the knife sweeps sideways over the bread).
- **One secondary motion per page,** slower (1.2–1.6 s): a dangling leg kicking (`.kick`, ±8–10° around the knee, as in the sample), a tail wagging, bubbles bobbing, a flag fluttering.
- Each moving group is its own group with `transform-box: fill-box` and a `transform-origin` at the shoulder (a corner of the group's box), with no transform attribute of its own and no animated parent. Only `transform` is animated.
- The resting frame (what static renders show) must read on its own: the tool touches the object.
- Always the reduced-motion block.

## Do and don't
- Do draw every animal whole, with hind legs, standing or sitting on something (a chair, a stool, the ground). Nothing floats, and nobody stands on boxes.
- Do give the two animals of a pair the same size; tell them apart by colour.
- Do pose every action the way it is really done (see Characters: the spreading grip).
- Don't put extra round shapes on knees, thighs or joints.
- Do lay objects that are worked on flat or in their natural position, seen from slightly above when they lie on a table. **Don't** hold anything upright in front of a belly: a three-year-old read upright slices as bears spreading their own bellies.
- Do keep the focal action (tool meets object) the most saturated and highest-contrast spot on the page.
- Do give every form one flat cel shadow on the lower right and a drifting ink line; keep eyes and mouths on register.
- Do keep stroke widths in canvas units, the same for big and small characters.
- Don't use black, pure white, gradients, filters, textures or transparency.
- Don't use `<circle>`, `<ellipse>` or `<rect>` for anything but the page background fill.
- Don't add story content: no extra animals or events; furniture and props only as far as the song line needs them.
- Keep each file under 150 KB (the sample is about 90 KB).

## Open questions for the human
- **Shark colour:** periwinkle as a starting point for the shark sketches.

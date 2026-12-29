# Style guide: the three-bears series

**Status:** approved by the author on 2026-12-23

Holds for every book in the series; the first is `egg-in-the-attic`.

**The chosen sketch is the standard:** bold flowing ink over smooth, transparent facets of clear colour, with big, chubby, silly figures close together. The style sample is that sketch, finished. A first, more worked-out sample with paper grain, blooms and space around the figures was rejected; do not go back in that direction.

- Style sample: `characters/style-sample.svg` (generator `generators/style-sample.mjs`), page 8 of `egg-in-the-attic` in the afternoon. Hold new work next to it.
- Colours: `generators/palette.mjs`. Generators use its names; the local colours of characters and things live with their generator.
- Drawing: `generators/ink.mjs`. Everything is drawn with it.

**The characters in the sample are stand-ins.** Their design (details, colours, clothes) is settled later on their own sheets. What does hold for them is the way of drawing described here.

## Intent
A funny adventure, full of speed and silly faces. The child is in the middle of it: the figures are large, close by and tumble over each other. The clear, warm colours keep it cosy, also when something has to stay hidden from oom Willem.

## Influences
- Pen and wash picture books: a confident brush line, transparent colour laid over it in a few layers.
- Slapstick cartoons: big heads, big eyes, wide mouths, limbs in the air.
- Animation backgrounds: a real room with depth, drawn with the same pen but in thinner, paler lines.

## Palette

### White
`WHITE` (`#fffdf4`) is only for eyes, teeth, glints and the shine on glass. Everywhere else the lightest tone is the `paper` of the day part, which lies under every wash and shows in the light facets and slim gaps along the line.

### One day, three palettes
The day part changes when a page is turned, never within a spread.

| | Morning (`morning`), pages 1–5 | Afternoon (`afternoon`), pages 6–11 | Evening (`evening`), pages 12–15 | Lamplight (`lamplight`), page 16 |
| --- | --- | --- | --- | --- |
| Light plane | `#ffe3d1` peach | `#fbeccb` cream | `#f9b36a` gold | `#ffe9c2` cream |
| Behind the figures | `#bfe6d3` mist | `#a9cfc4` mist | `#8f6f9f` mauve | `#f9b36a` gold |
| Other washes | `#74c3a2` mint, `#a9d67c` leaf | `#4f9a94` teal, `#e3b04b` ochre | `#54568c` dusk, `#6b6a9c` haze | `#8f6f9f` mauve |
| Deep | `#3a8f83` pine | `#1f5f68` deep | `#2b3364` night | `#54568c` dusk, `#2b3364` night: only through the window |
| Red (rare) | `#e8505b` | `#d9402f` | `#ef4a3a` | `#ef4a3a` |
| `light`, on every colour | `#ffe3d1`, 10 % | none: the colours as they are | `#f9b36a`, 12 % | `#ffd58a`, 10 % |
| `shadow`, on every shadow colour | `#6a5a92` violet, 30 % | none (`#1f5f68` for the setting) | `#2b3364` night blue, 36 % | `#7a4560` plum, 30 % |
| `paper`, under the washes | `#fdf0e4` | `#f8ecd0` | `#fde3bd` | `#fff0cf` |
| `ink` | `#4a3350` | `#26323f` | `#1d1c3c` | `#1d1c3c` |

The afternoon is the light of the sample. Wood is `#b07a48` with shadow `#4a2413` and the floor `#e7bd72` with shadow `#7a4a22` at every hour; the light changes them too.

- **Characters keep their local colours all day.** A local colour is a pair, `{ base, dark }`: the colour and its deep, warm or cool shadow colour (not just a darker version). `drawing()` lets the light of the day part fall on both, so a character never has "evening colours" of its own.
- **Colours stay clear.** Do not bleach or grey them. Depth comes from the paler ink and the `opacity` of the wash (0.7–0.8 at the back, 0.86 for figures).
- **Figures stand out against what is behind them:** brown bears against teal, mist or mauve, Jimmy against cream, ochre or gold. Where brown meets gold (evening, lamplight), the ink and a light plane behind the figure separate them.
- **Page 16 is evening and cosy.** Outside the window it is night (`night`, `dusk`), small in the picture. Inside, the lamp is the light source: cream and gold on at least two thirds of the page, plum shadows, no blue on faces.
- **Bright red is rare.** The three reds are for one small thing per page at most, and only when the description asks for it. On page 6 that is the tip of the cape and nothing else. Mouths (`#4a1f24`), tongues (`#e8786a`) and blushes (red at 24–30 % opacity) never read as bright red.
- No black and no pure white.

**App colours:** backdrop `radial-gradient(ellipse at 50% 35%, #a9cfc4, #4f9a94 85%)`, endpaper `#e3b04b`, back cover `#d9402f`. These are for `egg-in-the-attic`.

## Light
- **Direction:** upper right, on every page. Shadows sit on the lower left of a form, light facets on the upper right.
- **Morning:** soft and peachy. **Afternoon:** through the attic skylight. **Evening:** gold with violet and night-blue shadows.
- **A beam of light** is two transparent planes, `#ffe58f` at 0.34 and a narrower `#fff6c4` at 0.3 (`beam()`), over the setting and behind the figures, leading to the focal point, with one thin ochre line along each side.
- **Exceptions:** page 7 also has light from the crack in the egg, page 16 has the lamp. Place the lamp at the upper right, so forms keep their shadow side.

## Shading model
Transparent washes in smooth layered facets with crisp edges. `part()` lays these over each other, all inside the form:
1. `paper`, then the colour at 0.86.
2. A shadow facet on the lower left, in `dark` at 0.24. `shade` is its depth: 15 for heads and bodies, 9 for arms and soles, 5–8 for small parts.
3. On forms that are large enough, two pigment facets, one in `dark` at 0.13 and one in the colour itself at 0.45.
4. One light facet on the upper right, in `paper` at 0.34.
5. A darker rim inside the edge, in `dark` at 0.3.

The facets are smooth shapes with a clear edge: no blur, no gradients, no noise. The wash slips about 3 units off the line (`miss`), which leaves a slim sliver of paper on one side and a sliver of colour on the other. Keep it that small: it is looseness, not an effect.

**Contact shadows:** a flat oval in `#4a2a1c` at 0.3 under everything that rests on something, with two short groups of hatching.

## Edges and lines
A confident brush line in the day part's dark `ink`: smooth, bold, swelling from thin to thick, with tapered ends. Outlines are a few long strokes that overshoot or leave a small gap. Never trembling, dry, broken up or grey on figures.

| Line | Weight |
| --- | --- |
| Head and body | 5 |
| Limbs, objects, edges of shells | 4–4.5 |
| Eyes, mouth, brows | 3.4–5 |
| Inside: folds, claws, muzzle | 2.4–2.8 |
| Old things at the back | 3.2, wash at 0.78 |
| Planks, boards, second roof line | 2–2.6, ink at 0.45–0.55 |
| Main beams and roof edges | 4–6 |

- **Every page has the same style and the same line.** Quiet pages (7, 9, 13, 16) only have fewer movement strokes: none, or one small group.
- On the funny pages, movement strokes are short groups of two or three beside the moving part. They do not cross a figure, an outline or each other.
- Fur is a few flicks on the crown, cheek or back, not all around.
- Hatching: short groups of three to five strokes in shadows and on rough spots.

## Texture
None. No paper grain, blooms, cloudy patches, rough edges or filters. Two or three small groups of paint drops (`spatter`) in the setting are allowed.

## Shape language
- **Chubby and compact.** Bodies are short and round, limbs are thick and short with rounded ends, heads are big: about as large as the body, or larger.
- Round and soft for everything alive or stuffed: bears, cushions, bags, the lamp.
- Sharp only for what is broken or bites: eggshell, teeth, claws, tufts of fur.
- Man-made things have straight sides with rounded corners that lean a little. Nothing is drawn with a ruler.
- Recurring motif: the zigzag of the broken shell, echoed in Jimmy's teeth.

## Figures
- **Large and close together.** On a page with all of them the group fills the width and the lower two thirds. Figures overlap each other and the things around them, and may nearly touch the edge of the page.
- **Overlaps are clear.** Each hand and foot can be followed back to its body. Let a limb end over a different colour or well inside another form, not exactly on its outline.
- **Arms grow out of shoulders.** The torso has real, rounded shoulders just below the head. An arm starts at the top of the shoulder and its outer line runs on from the shoulder line; no closed outline or gap where arm and body meet. Never a separate sausage laid against the body.
- **Dungaree straps lie on the shoulders:** from the bib over the top of the shoulder, between neck and arm, never higher than the shoulder line and never floating.
- **Bent arms stay clean.** The inside of an elbow is one short crease; outlines never cross themselves or fill in to a black shape.
- **From the side the shoulder sits under the head,** below the ear or cheek, halfway the depth of the chest. It never falls behind the back of the head; the neck connects the two.
- **A paw that holds something grips it:** follow section 2 of the illustrate skill's anatomy-and-facing reference. The handle runs across the palm, the fingers curl round it and the thumb closes from the other side and can be seen. Never a mitten with an object stuck to its end.
- **Feet stand on the ground.** A bear that stands or walks shows the top of its feet: rounded furry feet, flat on the floor, with short toe lines at the front and no pads. The sole with its pads shows only when it really faces us: sitting with the legs forward, lying, falling over, or the lifted back foot of a run seen from behind.
- Faces do the acting: eyes, brows and mouth change together. Eyes are big and white with ink pupils and a glint, mouths open wide. Exaggerate.
- Bodies act too: upside down, legs in the air, arms flung up.
- No white edge around figures; the ink separates them.
- One `drawing()` per figure; `hiddenBy` leaves out what is covered by the figures in front.

## Characters

To be designed next; each gets a sheet and an entry in `characters/manifest.md`. Fixed so far, by the story: Tim is the oldest, Benny the middle one, Pom the youngest and smallest. Tim and Benny are boys, Pom is a girl (she). Each wears their own variant of dungarees. Oom Willem and Superbear are one body with two outfits; nothing on a page may give that away unless its description asks for it.

| Character | Sheet |
| --- | --- |
| Tim, Benny, Pom | characters/tim.svg, benny.svg, pom.svg |
| Oom Willem | characters/willem.svg |
| Jimmy | characters/jimmy.svg |

## Environments
- **Forest and hill (morning):** mint and leaf planes, trunks as bold brush shapes, the distance in mist with paler, thinner lines.
- **Attic (afternoon and evening):** a real room: brown roof planes on both sides, a cross beam, a cream gable above a wall of pale planks, a wooden floor, a skylight in the right roof plane with its beam of light. A lamp and a stack of bags at the back, cushions and a striped blanket in front. The same room every time; only the light changes.
- **Stairs (morning; dusk on page 13):** a plank wall and a sturdy banister.
- **Kitchen (page 16):** lamplight, a wooden table, beams as in the attic; the warmest place in the book.

Every setting has construction (beams, planks, tree trunks) that gives depth and leads to the figures.

## Composition
- **The art carries no text.** Every scene is a spread: a text page on the left, full-bleed art on the right. The art uses the whole 600 × 800 canvas and needs no text zone.
- **Text pages** (`art/text-NN.svg`):
  - a quiet background of one or two large, smooth washes in the light colours of the scene's own day part, mixed with at least 40 % `paper`;
  - behind the text the washes stay even: no facets with a visible edge, no lines, no spatter;
  - dark text in the day part's `ink` on it, always at least 7:1. Mauve, dusk and night are never behind text: evening text pages are diluted gold;
  - at most one small ink motif, at the edge and away from the text, taken from the scene (a fern, a piece of shell, a sock). It adds nothing to the story.
- **Text and art of a spread always belong to the same day part.** Page 16's text page is in lamplight. Colours at the fold match, so the two pages belong together.
- **Movement goes to the right**, towards the page turn; what comes back or hesitates goes left.
- Surprises may stand in the middle of the page, with everything thrown away from them (page 8). Otherwise the focal point is off-centre.
- **Camera plan for `egg-in-the-attic`:** wide 1, 4, 13; medium-wide 5, 11, 15, 16; medium 2, 3, 6, 8, 10, 12; close 7, 9, 14.

## Fonts
- Title and the sounds of things (*BONK!*): DynaPuff, weight 700.
- Text: Mali, weight 500.
- Spoken text: every character has a voice, a colour and a font of its own, without visible quotation marks. The colours are the clothes (Jimmy: his skin), darkened to at least 4.5:1 on the text page. Every font has the plain single-storey *a* and *g* of Mali; check both at a large size before showing or choosing another one.

| Voice | Colour | Font | Size (em) |
| --- | --- | --- | --- |
| Tim | `#28529c` | Playwrite NL, thickened with a stroke of 0.02em | 0.82 |
| Benny | `#486414` | Benny Hand, letter spacing 0.02em: Freckle Face with an *a* of our own, in `fonts/` of `egg-in-the-attic` | 1.12 |
| Pom | `#7340a8` | Delius Swash Caps, thickened with a stroke of 0.025em | 1.05 |
| Uncle Willem | `#963418` | Londrina Solid, letter spacing 0.02em | 1.14 |
| Jimmy, also *ROAAAR!* | `#0f6a70` | Sniglet 800 | 1.1, *ROAAAR!* 1.45 |
| The bears together | their letters in turn Tim's, Benny's and Pom's colour | Titan One in capitals, letter spacing 0.05em, every letter a little crooked (`together.ts`) | 0.98 |

Text is HTML, never part of the art.

## Animation
Subtle, at most one or two things per page: blinking eyes, a swishing tail, dust in the light. Always with the reduced-motion opt-out. The sample has two: Jimmy's tail (4 degrees, 3.2 s) and Pom's blink (every 5.5 s).

- Animate a whole `drawing()` by giving its group a class (`attrs: 'class="swish"'`). It bakes as its own layer.
- A moving part is a separate drawing, under or over the rest of the figure, and is never listed in `hiddenBy`: what lies under it must be complete.
- Eyelids are a drawing on top, a little larger than the eyes, with resting `opacity: 0`.

## Budget
- The limit is 150 KB per file; aim for about 120 KB. The sample, with four figures and a full room, is 130 KB. The look comes first.
- `ink.mjs` already leaves out what is covered. To save more, use fewer small forms: every washed form costs about 0.5 KB, a flat `patch` about 0.1 KB.

## Do and don't
- Do compare every page with the style sample, side by side.
- Do draw figures large, chubby and overlapping.
- Do keep the ink dark and smooth and the colours clear.
- Don't add grain, noise, blur, filters, gradients or bleached patches.
- Don't spread figures out to give each its own space.
- Don't thin or grey the ink on figures, also not on quiet pages.
- Don't use bright red as decoration.
- Don't draw with bare `<path>`, `<circle>` or `<ellipse>`; use `part`, `patch`, `line` and `blot`.
- Don't change `ink.mjs` or `palette.mjs` without regenerating every generator that imports them and looking at the result.

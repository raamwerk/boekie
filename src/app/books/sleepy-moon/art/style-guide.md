# Style guide: De maan kan niet slapen

**Status:** approved by the human (style, sample, app colours). Decisions at approval: the sun on page 8 has no face (the moon stays the only face in the sky); the star characters are soft five-pointed stars with rounded points, the background stars plain four-point twinkles.

Style sample: `characters/style-sample.svg` (generator `generators/style-sample.mjs`). Shared drawing helpers: `generators/paint.mjs`.

## Intent
A bedtime book for ages 3–6. A child should feel the hush of a big, soft night and be quietly on the moon's side: she is the one warm light in a cool, deep sky, and every page makes it a little sleepier until the dawn page warms everything up. The art should feel like transparent watercolour on soft paper, with glowing light, bled edges and no hard lines. It is deliberately the opposite of the fox book's crisp, flat cut-paper look.

## Influences
- Mid-century bedtime picture books painted in transparent watercolour: deep indigo night washes, wet-in-wet blooms in the sky, and lights left as glowing paper.
- Gouache-and-watercolour nursery illustration: soft, round characters with rosy cheeks, small simple features and no outlines.
- Night photography of moonlit hills: pale mist between ridges, a cool rim of light on every ridge facing the moon, and everything far away paler and bluer.

## Palette

Three colour keys share one palette. Hex values are the ones in the generators.

### Deep night: cover, pages 1–4

| Role | Hex | Used for |
| --- | --- | --- |
| Sky top (dark, instead of black) | `#0c1438` | top of the sky; the darkest colour in the book |
| Sky mid | `#1b2869` | middle sky; top text zone |
| Sky low | `#34408a` | sky above the horizon |
| Horizon | `#56508f` | the band just above the far hills (violet, not grey) |
| Sky blooms | `#5a4796` violet, `#2a5c8c` teal | large wet-in-wet patches, opacity ≤ 0.5 at the centre |
| Hill far / lit | `#38457f` / `#6672b0` | distant hills; the lit ridge band nearest the moon |
| Hill mid / lit | `#222f69` / `#46549a` | middle hills |
| Hill near / lit | `#131b46` / `#27326e` | foreground hills; the bottom text zone |
| Mist | `#9d98d2` | blurred bands between hill planes, opacity 0.3–0.45 |
| Houses | wall `#2c3672`, moonlit wall `#4a5596`, roof `#1c2358`, window `#10173f` | the sleeping village (all windows dark) |
| Trees | `#1a2459`, moonlit flank `#34418a` | soft poplar and bush shapes |
| Moon (accent, focal point) | core `#fff6da`, base `#fbe4a2`, warm `#f0c27e`, edge `#dda08c` | the moon's body, light to dark from the upper left |
| Moon shadow | `#a58bc0` | lavender wash on her lower right, at most 0.55 opacity |
| Moon pool / craters | rim `#d9975f`, crater `#ebc58f`, crater rim `#d7a56f` | pigment band inside her edge; a few faint craters, never on the face |
| Glow | `#ffe49a`, halo `#fff1c1` | the moon's light in the sky; star halos |
| Stars | `#fbe9b4` | twinkles and dots |
| Cheeks | `#f29a8c` | blush on every face (moon, stars, cloud) |
| Features | eyes `#33224d`, brows/nose `#b27265`, mouth `#7c3b55` | all faces; never black |
| Light (instead of white) | `#fdf3d8` | eye glints; the page text colour |

### Sleepy: pages 5–7
Same palette, but the night gets softer and warmer as the moon tires:
- the sky's middle and lower stops move towards plum: sky mid `#2a2766`, sky low `#4a3f86`, horizon `#6a5294`; sky top stays `#0c1438`;
- the violet bloom gets stronger (opacity up to 0.6) and the teal bloom drops out;
- the glow is wider and dimmer (radius × 1.2, opacity × 0.8);
- the cloud and blanket: cloud light `#c9cbe8`, cloud base `#a3a8d6`, cloud shadow `#7b7cb4`; blanket grey `#a9a8c4`, blanket shadow `#7f7ca6`, stitching `#d8d6ea`.

### Dawn: page 8
- Sky top stays dark enough for the text: `#2c2f6e` (top text zone), then `#5d4f94` lilac, `#c98aa8` rose, `#f4b48c` peach, and `#ffd9a0` at the horizon.
- Sun (no face): `#ffc85a` body, `#ffe7a8` core, glow `#ffd27a`; light peach on every ridge facing it: `#f4b48c`.
- Hills turn from indigo to plum-violet: far `#8a6fa6`, mid `#5c4a87`, near `#3a3170`.
- The sleeping moon pales: base `#f7e7c4`, shadow `#b9a3c9`; the clouds pick up rose: light `#f2c9cf`, shadow `#a38bbd`.
- Birds: `#3a3170` with a peach rim `#f4b48c`.

**App colours (approved, applied in `book.ts` and `book.css`):** backdrop `radial-gradient(ellipse at 50% 30%, #1b2869, #0c1438 75%)`, endpaper `#222f69`, back cover `#131b46`. These are the sky mid, sky top, hill mid and hill near colours, so the reader blends with the art. They replace `#1c2a63` → `#070d26`, `#22306e` and `#0d1a45`, which are close but slightly greyer. `book.css`'s `:host` background should follow the back cover.

## Light
- **Direction:** the moon is the light source. On every night page the light comes from wherever the moon is on that page (upper right in the sample). Ridges, trees, houses, the owl and the cloud are lighter and warmer on the side facing her.
- **Colour of the light:** pale moon-gold (`#ffe49a` glow) close to the moon, cooling to blue-lilac (`#6672b0`, `#46549a`) on ridges further away.
- **The moon herself** glows from within. She is brightest at the upper left of her disc (core `#fff6da`), turns warmer towards the edge (`#f0c27e`, `#dda08c`), and has a soft lavender shadow on her lower right. She is always the lightest and most saturated area of a night page.
- **Shadow colour and temperature:** cool indigo and lavender, never a darker version of the local colour. Shadows on warm forms go towards `#a58bc0`; shadows on cool forms go towards `#131b46`.
- **Exceptions:** page 8 is lit by the rising sun low on the horizon (warm peach light, violet shadows). On the cover the moon is lit the same way as on the pages.

## Shading model
**Soft wash shading,** three tones per form, built from gradients and clipped shapes:
1. **Base wash:** the local colour, as a gradient in `userSpaceOnUse` running from the lit side (lighter, warmer) to the far side.
2. **Shade wash:** one hue-shifted shadow colour on the side away from the light. It is a clipped shape or a radial gradient with a soft transition (0 → about 0.5 opacity over the outer 30% of the form), never a hard-edged cel shape.
3. **Lit flank:** a lighter band or shape on the side facing the light (a ridge band offset 6–9 units, a tree flank, the moon-side of the owl and the cloud).

Extras: **pigment pooling**, a thin band (2–4 units, about 35% opacity) of a slightly darker, warmer tone just inside the edge of big washes, as where watercolour dries. Characters get a soft, blurred **contact or occlusion shadow** where they touch a branch, a cloud or the ground. No glossy highlights except the eye glints.

## Edges and lines
- **No outlines** on anything. Edges come from value and colour contrast.
- **Bled edges:** every wash group gets the displacement filter `washFilter` from `paint.mjs`. Use scale 6–7 for scenery and 2.5 for characters, so edges wobble slightly as if painted. Its region must be in user space (resvg crashes otherwise); a character drawn around its own origin passes `region: [x, y, w, h]` in its local units.
- **Faces stay crisp:** eyes, brows, nose, mouth and lashes sit outside the filtered group, drawn as tapered brush marks (`mark()` in `paint.mjs`) in the feature colours. Eyes are solid `#33224d` with one big and one small `#fdf3d8` glint.

## Texture
One texture for the whole book: `paper()` from `paint.mjs`, the last thing in the `texture` layer of every file, same scale and strength everywhere:
- **Tooth:** fractal noise at base frequency 0.7, dark indigo specks, opacity 0.2. It gives the cold-pressed paper grain, visible on the moon and the lighter washes.
- **Blooms:** low-frequency noise (0.007 × 0.011) in pale violet, multiplied at opacity 0.36. It gives the uneven pigment of a watercolour wash, mostly visible in the dark areas.

Do not add per-object textures.

## Shape language
- **Round and soft**, heavy at the bottom: the moon's disc, rolling hills, round lumpy clouds, a round owl. The few straight lines are the house walls, roof slopes and the long, near-horizontal lines of hills and mist, which keep the pages calm.
- Organic shapes are built with `smooth()` (Catmull-Rom through hand-placed points) or `roundForm()` (a slightly irregular ellipse). Never use a perfect circle; even the moon has a 1% wobble.
- **Motifs:** the circle of the moon, echoed in round cheeks, round eyes and cloud lumps. The long, soft horizontal of hills and mist.
- Ends taper: tree tops, lashes, brows, the sigh's breath and twinkle points.

## Characters

| Character | Proportions | Identifying shapes | Colours | Sheet |
| --- | --- | --- | --- | --- |
| The moon (she) | A full disc, radius about 118 at reference scale. The face takes the middle 60% and sits a little low, with a lot of forehead. The face is turned slightly left or right, never dead centre. | Round disc; large oval eyes with lash flicks; rosy cheeks; small curved mouth; a few faint craters away from the face | Moon colours, cheeks, features | characters/moon.svg |
| The owl | Head and body one rounded pear shape (head about half the height); small wings, tiny feet gripping the branch | Two soft ear tufts; a pale facial disc; big round amber eyes | Body `#8a6a7e` plum-brown, shadow `#5d4466`, facial disc `#f1dcc0`, eyes `#f2b33d`, beak `#e8a24a`, lit flank `#b08a8e` | characters/owl.svg |
| The stars | Soft five-pointed stars with rounded points, about 0.25–0.4 of the moon's radius; the face is in the centre | Rounded points; a tiny face; twinkling = a small four-point glint on one arm tip and a swelling glow, eyes open | `#fbe9b4`, shadow `#e9b96a`, halo `#ffe49a`; the same cheeks and features | characters/stars.svg |
| The little cloud | A lumpy cloud about 1.5 times the moon's radius wide, flat-ish bottom; a small face low on the front lump | Three or four round lumps of different sizes; small stubby "arms" to carry the blanket | Sleepy-key cloud colours | characters/cloud.svg |
| The blanket (object) | Draped soft rectangle with a scalloped hem | Running stitches along the hem | Sleepy-key blanket colours | on characters/cloud.svg |

The background stars (tiny four-point twinkles and dots, from `starfield()`) are scenery and have no faces. Only stars that act in the story get faces.

The moon's moods (awake, sighing, wide-eyed, yawning, asleep) are expressions on her sheet. They change the eyes, brows, mouth and a slight head tilt together, not the mouth alone.

## Environments
- **Night sky:** a vertical gradient with one or two wet-in-wet blooms, a scatter of stars kept away from the moon's halo, and the moon's two-step glow (wide, faint gold; tight, bright halo).
- **Hills and village (pages 1, cover):** three planes of rolling hills, each with a moonlit ridge band and a pale mist band between the far and middle planes. Small houses (all windows dark) and soft poplar trees sit on the middle plane. The detail level is low: shapes only, no grass blades or tiles.
- **Owl's branch (page 3):** a dark, gently curving branch in the foreground (`#1a2459`, lit flank `#34418a`), with a few tapered leaves.
- **Sky among the clouds (pages 6–8):** soft cloud banks in the sleepy and dawn keys, with lumps of varied size.

## Composition
- **Text zone:** cream (`#fdf3d8`) text sits directly on the art with a soft dark shadow, with no card behind it. The top zone is about y 50–230 and the bottom zone about y 570–745. Inside a zone:
  - only dark, even colours: sky top/mid, the near or mid hill, or the dawn sky top `#2c2f6e`;
  - no colour above relative luminance 0.16, so the text keeps at least 4.5:1. `#6672b0` is already too light; in practice, stay at or below `#56508f` (about 6.5:1);
  - no faces, no glow, no bright stars (keep `starfield` out with `keepOut`), and no mist bands.
- **Text zones per page:** 1 bottom, 2 top, 3 bottom, 4 bottom, 5 top, 6 bottom, 7 top, 8 top. The cover has the title in HTML at the top (about y 40–300), so keep the moon below it.
- **Camera plan:**
  - Cover, medium-wide: the moon large and slightly below centre, a starry sky, soft hills at the bottom.
  - Page 1, wide establishing shot: village on the middle hills, above the dark foreground hill of the text zone; the moon small and high.
  - Page 2, medium-close: the moon large in the lower half, sighing.
  - Page 3, medium: owl on a foreground branch, the moon smaller in the sky behind.
  - Page 4, close-up: the moon's face fills the upper two thirds.
  - Page 5, medium: the moon in the lower half, stars large and close around her.
  - Page 6, medium: the cloud with the blanket drifting towards the moon.
  - Page 7, close-medium: the moon tucked in under the blanket in the lower half.
  - Page 8, wide: the dawn sky, the sun at the horizon, the moon asleep in the clouds, a few birds.
- **Facing pages:** 2|3, 4|5 and 6|7 share a spread. Keep the sky colour at the spine compatible, and keep the moon on each page away from the spine. On 2|3 the moon on page 2 and the owl on page 3 face towards each other.

## Animation
Optional and subtle; every file with animation includes the reduced-motion opt-out:
- stars twinkle: opacity 1 → 0.55, 3–5 s, staggered;
- the moon floats: 6 units up and down over 6 s;
- the star characters on page 5 twinkle softly, staggered, about every 5 s: the glow swells and softens, a small cross-light glint on one arm tip grows and fades, and the star swells by a few percent. Smooth ease-in-out, never an on/off flicker; the eyes stay open;
- the cloud drifts a few units sideways.

## Do and don't
- Do keep the moon the lightest, warmest and most saturated thing on every night page.
- Do give every ridge, tree and character a lit side towards the moon and a lavender or indigo shade side away from her.
- Do keep the wash filter on scenery and bodies, and keep facial features crisp outside it.
- Do keep the text zones dark and even.
- Don't use outlines, black, pure white, hard cel shadows or glossy highlights.
- Don't use perfect circles or ellipses for organic forms, even the moon.
- Don't use `<text>`. "Zzz" sleep marks are drawn as tapered paths in `#fdf3d8` at about 0.8 opacity.
- Don't put the wide glow or bright stars behind text.

# Vector illustration techniques

Craft that applies whatever the style. The style guide picks *which* options a book uses. This file explains *how* to execute them well in SVG.

## 1. Building forms instead of placing primitives

**Work from big to small.** First the gesture (one curve for the action of the pose), then two or three big masses (head, chest, hips), then the silhouette that wraps them, then features, then detail. Never start with the eyes.

**Draw shapes as paths with smooth Béziers.**
- Use cubic curves (`C`/`S`). At a smooth node the incoming and outgoing control points lie on one line through the node; `S` gives you this automatically.
- Use as few nodes as possible: roughly one at each extreme of a curve, plus one where it changes direction. More nodes make wobbly shapes.
- Make every organic shape **asymmetric**: one side straighter, one side rounder. A perfectly symmetric oval reads as a primitive.
- Contrast **straights against curves** (a straight back against a round belly) and **big against small** (a big body, small feet).
- **Taper** ends: tails, leaves, fingers, flames and fur tufts go to a point or a narrow rounded end, never a blunt one.

```svg
<!-- primitive: reads as a placeholder -->
<ellipse cx="0" cy="-60" rx="45" ry="60" fill="#f26b21"/>
<!-- built form: pear-shaped body, straighter back, rounder belly, a weight shift -->
<path d="M-8 -122 C22 -124 44 -96 46 -58 C48 -22 34 0 4 2 C-26 4 -46 -14 -44 -48
         C-42 -84 -34 -120 -8 -122 Z" fill="#f26b21"/>
```

**Merge overlapping masses into one silhouette.** A head that sits on a body as a separate circle looks like a snowman. Let shapes flow into each other (neck, cheek fur, shoulders), and draw the outer contour as one path where the forms connect.

**Overlap to explain depth.** The far leg sits partly behind the body, the near ear overlaps the head. Every overlap tells the eye which form is in front.

**Variety in repeats.** Trees, flowers, clouds and stones in one scene differ in size, angle and shape. Use `<use>` for the base form if you like, but transform each copy (scale, rotate, mirror) and vary at least some of them by hand.

## 2. Characters for young children

- **Proportions:** big head (one half to one third of the body height), compact body, small hands and feet. Eyes sit low on the face, with a lot of forehead.
- **Readable at a glance:** each character has one or two strong identifying shapes (the fox's tail and pointed ears, the hare's long ears) and a limited palette of its own.
- **Expression** comes from brows, the shape of the eyes, the mouth and head tilt together. A mouth change alone is weak. Keep a small, consistent set from the model sheet.
- **Gesture:** a pose has a line of action (a C or S curve through the body) and visible weight: which foot carries it, where the body leans. Stiff, upright, symmetric poses look dead.
- **Contact shadow:** a soft, dark, flattened shape under feet and objects that touch the ground. Without it, things float.

## 3. Value and light

**Plan values first.** Before colour, a picture works in about three value groups: light, middle and dark. The focal point gets the strongest contrast. Check the greyscale view in the review image: if everything is mid-grey, the image will look flat however nice the colours are.

**One light source** per book, or per scene if the story moves through time of day, recorded in the style guide (e.g. "upper left, warm afternoon"). Every form is lit from that side.

**Shading models** (the style guide picks one):

- **Flat with cel shadows:** one shadow shape per form, on the side away from the light, clipped to the form:
  ```svg
  <defs><clipPath id="body-clip"><path id="body-shape" d="…"/></clipPath></defs>
  <use href="#body-shape" fill="#f26b21"/>
  <path d="…crescent on the shadow side…" fill="#c94f12" clip-path="url(#body-clip)"/>
  ```
  The shadow colour is not just a darker version: shift it in hue (usually cooler, towards blue or purple) and lower its saturation slightly. Optionally add one small highlight shape on the lit side.
- **Soft gradients:** gradients aligned with the light direction, with `gradientUnits="userSpaceOnUse"` so the light falls consistently across forms. Combine with cel shadows for form turns and cast shadows; on their own, gradients look plastic.
- **Textured:** flat or cel shading plus a grain or brush texture, as a `<pattern>` or a filter (`feTurbulence` composited into the shape), used sparingly and at a constant scale over the whole picture.

**Extras that sell the form:**
- **Rim light:** a thin, bright edge on the side of a form facing a strong light behind it.
- **Bounce light:** a slightly lighter, warmer band at the bottom edge of a shadow, the light reflected from the ground.
- **Ambient occlusion:** darkening where forms meet: under the chin, where an arm meets the body, where a tree meets the ground.

## 4. Colour

- **Palette with roles:** base colours per object, a shadow colour for each, one or two highlights, one accent for the focal point. Use only colours from the style guide.
- **No pure black or pure white** for large areas. Darks lean towards the palette's coolest colour and lights towards its warmest.
- **Saturation hierarchy:** the focal point is the most saturated. Backgrounds and distance are less saturated.
- **Temperature:** with warm light, shadows go cooler, and the other way round. This one rule adds a lot of richness.
- **Mood across the book:** the colour keys can shift with the story (for example a sad page cooler and darker, a happy ending warmer), as long as the palette stays the same.

## 5. Depth

- **At least three planes:** foreground, middle ground, background.
- **Atmospheric perspective:** the further away, the lighter (or darker, at night), the bluer, the less saturated and the less contrasty. The background never competes with the subject.
- **Scale and overlap:** distant objects are smaller and partly hidden.
- **Detail falls off with distance:** far trees are simple shapes, near grass gets blades.
- **Framing foreground:** a branch, a stem or the edge of a leaf in a corner, slightly out of scale, pulls the viewer in. Keep it out of the text zone.

## 6. Composition

- **One focal point** per page, placed off-centre (near a third) unless the story calls for a symmetrical, calm image.
- **Leading lines:** paths, branches, gazes and limbs lead to the focal point. In a picture book, movement to the right leads to the next page, and movement to the left reads as hesitating or going back.
- **Text zone:** the style guide says where text sits (top or bottom). Keep that zone calm, with enough even contrast behind the text. Do not put a face or an important action there.
- **Avoid tangents:** edges that just touch each other, or the page edge, look like mistakes. Overlap clearly or leave clear space.
- **Vary the camera across the book:** wide establishing shots, medium shots, an occasional close-up for an emotional moment. Avoid repeating the same distance page after page.
- **Facing pages:** in spreads, pages 2|3, 4|5, … sit side by side. Keep the horizon and colour key compatible, and avoid putting the two pages' focal points right next to the spine.

## 7. Detail and texture

- **Density follows importance:** detail around the focal point, rest areas elsewhere. A uniformly detailed picture is tiring and has no focus.
- **Characteristic details** instead of generic ones: one cracked tile, a worn path in the grass, a patched elbow. These make a world feel lived in.
- **Edges:** if the style uses lines, vary the weight: thicker outside and in shadow, thinner inside and in light. If it doesn't, edges come from value and colour contrast.
- **Texture** at one consistent scale across the book. Mixing a coarse texture on one object with fine grain on another looks like a collage error.

## 8. SVG mechanics

- `clipPath` keeps shading inside forms; define the shape once with an id and `<use>` it for both the fill and the clip.
- Gradients with `gradientUnits="userSpaceOnUse"` behave consistently across shapes; `objectBoundingBox` stretches with each shape.
- `<use>` repeats a shape inside one file (leaves, grass tufts, stars), each with its own transform.
- `mix-blend-mode: multiply` on shadow shapes gives natural shadows over any colour. It works in browsers and in the render tool.
- **Filters are expensive.** Prefer gradients and shapes. If you use `feGaussianBlur` for soft shadows, use a small `stdDeviation` and a tight filter region (`x`, `y`, `width`, `height`). Never apply a filter to the whole page if it can be avoided.
- Keep path data compact (1 decimal, relative commands where it helps), within the size budget.

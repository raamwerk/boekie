# Quality checklist

Every gate is yes or no. Check them on the renders, not on the source. An illustration is done when every gate is a yes, or when the remaining no's are reported explicitly.

## Construction (colour render, silhouette render)
- [ ] Organic forms are built paths with smooth curves. No primitive circles, ellipses or rectangles stand in for heads, bodies, leaves, clouds, trees or hills.
- [ ] Each character's pose reads as a black silhouette: you can tell who it is and what they are doing.
- [ ] Forms overlap to show depth. No stacked "snowman" shapes, and no parts that merely touch.
- [ ] Repeated elements vary in size, angle and shape.
- [ ] Ends taper where they should (tails, leaves, ears, fur).

## Value and light (grey render)
- [ ] There are clear light, middle and dark groups, not an even mid-grey.
- [ ] The strongest contrast is at the focal point.
- [ ] All forms are lit from the style guide's light direction.
- [ ] Everything that touches the ground has a contact shadow.
- [ ] The text zone is calm and even, with the text colour readable on it.

## Colour (colour render)
- [ ] Only palette colours from the style guide are used.
- [ ] Shadows shift in hue, not just darken.
- [ ] The focal point is the most saturated area, and the distance is less saturated.
- [ ] There is no large area of pure black or pure white.

## Depth and composition (colour render)
- [ ] At least three depth planes, with atmospheric perspective.
- [ ] One clear focal point, not dead centre unless intended.
- [ ] No awkward tangents with other shapes or the page edge.
- [ ] Characters face or move in a direction that supports the story and the page turn.

## Characters (colour render next to the model sheet)
A pose taken unchanged from an approved sheet is good: check only its placement, overlaps and contact, not its hands, joints and clothes again.
- [ ] Proportions, colours and identifying details match the model sheet.
- [ ] The expression and gesture fit the moment in the text.
- [ ] Hands: each is attached at the wrist of its own arm, left and right are mirrors, the thumb is on the side the table in `anatomy-and-facing.md` gives, and the digit count matches the sheet.
- [ ] **Hand table (every new pose that shows hands):** a written table with one row per visible hand, made from zoomed `--crop` renders: hand (left/right of the character), near/far (arm attached to the matching shoulder), view (palm/back), thumb where the pose spec says (page terms), finger direction, attached at the wrist; for a grip, the object's axis is parallel to the curl axis and the object passes through the closed hand, fingers wrapping in front of it, none through it. Every cell is a yes. "Looks fine" is not a pass.
- [ ] Facing: head, torso, hips and feet agree with the pose spec; the near arm and near leg are the same body side and drawn in front.
- [ ] **Joints, per pose, on enlarged crops** (of head and shoulders, arms, hips and feet; the most unusual poses first): neck, shoulders, elbows, hips and knees run on without a gap, a closed outline or a dark wedge, and standing feet show their tops, not their soles. See *Joints* in `anatomy-and-facing.md`.
- [ ] **Clothes, per pose, on the same crops:** every part sits on the side of the body where the design has it, shows only where that side is visible, lies on the body, and pairs are equal.

## Story fidelity (manuscript)
- [ ] Everything in the illustration description is in the image.
- [ ] Nothing was added that changes the meaning: no extra characters, objects or events.
- [ ] The `alt` text in the page component follows the description.

## Book (contact sheet, proof)
- [ ] The palette, lighting and character rendering are consistent across all pages.
- [ ] Camera distances vary; not every page is the same medium shot.
- [ ] Facing pages work together in the spread proof.
- [ ] The text is readable and overlaps nothing important in either layout.
- [ ] Covers work at thumbnail size: the title area is clear and the main shape reads.

## Technical (`pnpm art check`)
- [ ] The check passes: canvas, layers, no forbidden elements, unique ids, within the size budget, wired into the page component (`<app-art>` with a `label` for pages, without one for the cover).
- [ ] Animations, if any, are subtle, on small groups, and have the reduced-motion opt-out.
- [ ] `pnpm art bake <slug>` succeeds.

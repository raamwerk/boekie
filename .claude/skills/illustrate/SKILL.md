---
name: illustrate
description: Draw vector illustrations for Boekie books to a consistent professional standard - style guides, character model sheets, covers and page art (SVG files in src/app/books/<slug>/art/). Use for any drawing, redrawing or art-direction work on a book, whatever the style. Enforces a render-and-critique loop with the `pnpm art` tooling.
---

# Illustrate

This skill sets the **process and the quality bar** for book illustrations, not a style. Each book chooses its own style in its style guide; whatever the style, the result must look like professional picture-book illustration: deliberate shapes, a clear light and value structure, depth, characters that stay on model, and composition that serves the text.

The most common failure is drawing blind: writing coordinates in one pass, never looking, and falling back to circles and ellipses. Everything below exists to prevent that.

## Ground rules

- **The story decides what is shown.** Draw what the page's illustration description says, nothing more: no extra characters, objects or events. You decide *how*: composition, style, colour, incidental details that do not change the meaning. If the description is ambiguous, ask; do not invent.
- **Never edit story text.** Text lives in the page components and the manuscript, which the human has approved.
- **Look at every change.** After each meaningful edit, render and read the PNGs. Never deliver art you have not looked at.
- **Primitives are scaffolding, not art.** `<circle>`, `<ellipse>` and `<rect>` are fine for blocking in and for things that really are geometric (a window, a ball). Organic forms (bodies, heads, leaves, clouds, hills, hands) are hand-built `<path>`s with smooth Béziers. See [references/techniques.md](references/techniques.md).

- **Build bodies, don't assemble them.** Characters are rigs (joints, a near and a far side, hands in a wrist frame, one facing flip per pose; main and side characters alike, one-page characters too), and every page starts with a written pose spec: facing, feet and, per visible hand, which hand, shape, view, thumb side on the page, what it holds and the elbow direction. Shape, view and side are three independent choices; one hand function takes all three. This prevents swapped or upside-down hands and bodies whose parts face different ways. See [references/anatomy-and-facing.md](references/anatomy-and-facing.md).

## Books in a series

If the manuscript names a **series**, its style guide, returning characters, manifest, `sheet-pose.mjs` and shared generators live in `src/app/series/<series>/art/`, laid out like a book's `art/`. Read "the style guide" and "the manifest" in this skill as the series' ones, plus the book's own if it has them.
- Book generators import from the series (`../../../../series/<series>/art/generators/tim.mjs`); never copy a shared character or helper into a book.
- Style sketches, the style sample and sheets of returning characters are drawn in the series folder; `pnpm art render` and `check` accept the series slug. Covers, pages and one-book characters stay in the book.
- Shared art may grow (a new pose, expression, view or outfit), but what is approved keeps its look. After changing a shared generator, regenerate the art of every book in the series and check with `git diff` that nothing changed unintentionally.

## Tooling

| Command | What it gives you |
| --- | --- |
| `pnpm art render <slug> <name> [--crop=x,y,w,h] [--full]` | `.art-proofs/<slug>/<name>.review.png`: one image with the colour render, the greyscale render (values) and the silhouette (subject layer in black) side by side, plus for covers the shelf-size thumbnail. `--crop` adds `.crop.png`: a zoomed region in canvas units, to judge faces and fine detail (in PowerShell, quote it: `'--crop=x,y,w,h'`). `--full` also writes each view at full size (`.png`, `.grey.png`, `.silhouette.png`, `.thumb.png`). `<name>` is e.g. `page-03`, `cover`, `characters/<name>`. |
| `pnpm art sheet <slug>` | Contact sheet of cover and pages, in colour and greyscale: consistency across the book. |
| `pnpm art proof <slug>` | Screenshots of the real reader with text, as spreads and single pages. |
| `pnpm art check [slug]` | Lint: canvas, layers, forbidden elements, ids, size budget, wiring into page components. Must pass. |

Read the PNGs with the Read tool. Renders are static: CSS animations do not play in them.

File format and conventions: [references/svg-format.md](references/svg-format.md). Quality gates: [references/checklist.md](references/checklist.md).

## Working economically

Images and large files are the expensive part of this work. Spend them where they change the result:

- **One image per pass:** read the `.review.png`. Use `--crop` to judge a face or fine detail and for the checklist's gates on hands, joints and clothes, and `--full` only when the review image is too small to decide something.
- **Never read SVG files** in `art/`: they are generated output. Read the generator instead, and only the part you need (use Grep to find it).
- **Characters come from the manifest:** `art/characters/manifest.md` lists each character's poses, expressions, origin, facing, bounds and how to place them. Read it instead of the sheets or the character generators. Look at a sheet's render only when you need to compare a character with its model.
- **Reuse, don't copy:** shared drawing helpers live in the book's generator modules (for example a scenery module with trunks and foliage, and `sheet-pose.mjs` for copying poses). Import them; add a helper there when a second illustration needs it.
- **Edit, don't rewrite:** after the first version of a generator, change it with targeted edits, not by writing the whole file again.

## Workflow

### Sketches (before the style guide and each character sheet)
The human chooses a style, and later each recurring character, from three **sketches** drawn by parallel runs: `characters/sketch-style-<a|b|c>.svg` (the page canvas, one small scene from the book) and `characters/sketch-<name>-<a|b|c>.svg` (one pose and one face). Each run gets its own direction in the brief; make it clearly that direction.

A sketch is quick and rough on purpose: big shapes in their final colours, the light direction, the style's edges and texture, the character's proportions and identifying features. One or two passes; skip thumbnails, fine detail and the full checklist, but read the review image once and fix what makes it misleading. Joints and feet must be right in a sketch too (see *Joints* in the anatomy reference): the human sees the error instead of the design. Its generator is self-contained (`generators/sketch-<…>.mjs`, no new shared modules). Once the choice is made, the chosen sketch is the starting point for the style sample or model sheet, and all sketches of that subject are removed with their generators.

### 1. Style guide (once per book)
Create `src/app/books/<slug>/art/style-guide.md` from [references/style-guide-template.md](references/style-guide-template.md). Base it on the manuscript (age, mood, settings, characters), its art brief, which records the choices the human made, and the chosen style sketch. Make concrete decisions: hex values, a light direction, a shading model, edge treatment, shape language. Avoid vague adjectives.

Prove it with a **style sample**: one small vignette (`art/characters/style-sample.svg`) that shows palette, shading, edges and texture together. **The chosen sketch is the standard**, also for how finished the art is: the human chose its energy, simplicity and closeness, not only its colours. Clean up what is wrong, but don't smooth it, add texture or spread the figures out. Hold the sample next to the sketch; if the sketch is more fun, the sample is not done. Render it and critique it before presenting. **The human approves the style guide and sample before anything else is drawn.**

### 2. Character model sheets (once per character)
For every recurring character, make `art/characters/<name>.svg` from the chosen sketch and the character's card in the manuscript: the character in about three poses the book needs, plus about three expressions (head close-ups). Follow the construction method in the techniques reference: gesture line → masses → refined silhouette → features → light and shadow → detail. Build the character as a rig as described in [references/anatomy-and-facing.md](references/anatomy-and-facing.md), and include a turnaround (the views the pages need: at least front, 3/4 and side) and the set of hand shapes.

The silhouette render must make each pose readable, and the grey render must show the light structure. **The human approves each sheet.** From then on the sheet is the source of truth: proportions, colours, shapes and details stay the same on every page.

With each sheet, add or update the character's entry in `art/characters/manifest.md`: how to place it (its pose function, or `sheetPose`), the poses and expressions, the origin, the facings and hand shapes available, the digit count, the bounds of each pose at scale 1, and its size relative to the other characters.

### 3. Each illustration (cover and pages)
Work in passes, rendering after each one:

0. **Pose spec:** before drawing, write each character's pose spec as a comment at the top of the generator (facing of head, torso and feet; near and far arm, and per visible hand: left/right, near/far, shape, view, thumb side in page terms, what it holds, elbow direction; weight; gaze), using only views and hands that the model sheet offers. See [references/anatomy-and-facing.md](references/anatomy-and-facing.md).
1. **Thumbnails:** in a scratch file, block in two or three different compositions with flat value shapes (camera distance, placement, the text zone from the style guide). Render them, choose the strongest for focal point, depth and readability, and note why. Delete the scratch file afterwards. Skip this step when the composition is already settled: the description or the human fixes it, or a revision keeps it.
2. **Block-in:** set up the layers and lay down large shapes in their final colours. Check the grey render: is the focal point the area of highest contrast, and is the text zone calm?
3. **Forms:** build the real shapes. Place characters as the manifest says (their pose function or `sheetPose`), marked `<!-- from characters/<name>.svg#pose-<pose> -->`. Check the silhouette render.
4. **Light and shadow:** apply the shading model from the style guide. Every form gets light and shadow from the same direction, and characters get contact shadows.
5. **Detail and texture:** put detail where the eye should go, and keep it sparse elsewhere.
6. **Review:** go through every gate in the checklist using the renders, including the written per-hand table made from zoomed `--crop` renders. For a cover, check the thumbnail too: it has to work at shelf size.

**Critique in writing after every render**: list concrete, fixable issues, e.g. "the tail is a single fat crescent: needs a taper and a lighter tip with fur breaks", or "background trees have as much contrast as the fox: push them lighter and bluer". Fix several issues per pass, then render once. Steps 2–5 may share passes when the shapes come from approved helpers and sheets. **Stop as soon as every checklist gate passes**, checked on the review image; no extra passes for their own sake. If gates still fail after about six passes, stop and report what is unresolved rather than delivering silently.

### Revisions
The human has seen the drawing and named what to change. Everything they did not name is approved, so a revision is an edit, never a new take:
1. **Keep the version they saw:** copy its SVG to your scratchpad before you change anything.
2. **Change only what was named,** by adding or adjusting that part. Leave pose, position, proportions, colours and the other parts alone, also if you see something to improve: report that instead. If the change cannot be made without moving something else, stop and say so.
3. **Keep the rest identical.** If the drawing code uses a random sequence, make sure the edit does not shift it for the strokes that follow (save and restore its state around an addition). A change in a shared module must leave the other art that uses it unchanged.
4. **Compare old and new** at the same size and crop. Any difference outside the named spot is an error to undo. If the version they liked is lost, restore that first.

Only the changed spot goes through the checklist again. A revision that asks for a different pose, design or composition is new work and follows the normal passes.

### 4. Whole book
When pages are done:
- `pnpm art sheet <slug>`: look at palette, lighting and pacing (varied camera distances, a clear rhythm) across the book. Pages the human approved stay as they are; report what stands out instead of changing it.
- `pnpm art proof <slug>`: check text contrast and overlap in both layouts. Facing pages in spreads are 2|3, 4|5, …; they should sit well together.
- `pnpm art check <slug>` must pass.

## Reporting

Your own checklist comes first, but it is not the last look: a model sheet, cover or page is reviewed by the `art-reviewer` agent before the human sees it (see the `create-book` skill). Fix the errors it finds and leave the rest as it is.

Whoever asked for the work gets back:
- the files created or changed;
- the path of the final review image (`.review.png`), so the human can be shown it;
- the number of passes and a short summary of what improved; for a revision, one image with the old and the new version side by side, and anything that changed besides what was asked;
- any checklist gates that are still weak, and any questions about the description.

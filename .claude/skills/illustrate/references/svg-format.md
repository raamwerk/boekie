# Art file format

## Where files live

```
src/app/books/<slug>/art/
  style-guide.md            art direction for the book
  characters/<name>.svg     model sheets and the style sample (not shipped)
  characters/sketch-*.svg   sketches to choose a style or character from; removed once chosen (not shipped)
  characters/manifest.md    how to place each character: poses, expressions, origin, facing, bounds (not shipped)
  cover.svg                 cover art, without the title (the title is HTML)
  page-01.svg, page-02.svg  one illustration per content page
  text-01.svg               optional: calm background of a text page left of page-01.svg
  generators/<name>.mjs     optional: the script that builds <name>.svg (not shipped)
  generators/<module>.mjs   shared helpers the generators import (not shipped)
```

### Generators

Building an SVG with a small Node script is often the best way to work: shapes, shadow crescents and repeats are defined once and regenerated after every change. If you use one, it is part of the deliverable and lives in the repo, so the art can be revised later:

- **All names are English**, whatever the book's language: files, generators, functions, ids, poses and expressions. A character with a real name keeps it (`gerard.svg`); one that is only called by a common word is named in English (`fox.svg`, `foxPose`, not `vos`). Only the page components' text and `label` use the book's language.
- one script per art file, named after it: `generators/<name>.mjs` builds `characters/<name>.svg`, and `generators/page-03.mjs` builds `page-03.svg`. Shared helpers go in their own module next to it (`generators/<name>-poses.mjs`).
- anything two illustrations draw the same way (scenery such as trees, grass and flowers, the rounding helper, the seeded random generator) lives in one shared module that every generator of the book imports, never in copies. A scenery module takes the page's palette, so a page can change the light (dusk, sunset) without its own copy. Changing a shared helper must not change existing art: regenerate all generators that import it and check that their SVGs are unchanged, unless the change is meant to.
- `generators/sheet-pose.mjs` exports `sheetPose(character, pose, transform)`: an approved pose group copied unchanged from `characters/<character>.svg`, with the defs it uses. For a new book, copy it from a book that has one.
- Node built-ins only, no dependencies, no absolute paths. Write by default to the art file relative to the script, or to a path given as the first argument:
  ```js
  const OUT = process.argv[2] ?? new URL('../characters/<name>.svg', import.meta.url);
  ```
- running `node src/app/books/<slug>/art/generators/<name>.mjs` must reproduce the committed SVG exactly. Never hand-edit an SVG that has a generator; change the generator and regenerate.
- throwaway experiments (crops, bisecting, one-off checks) stay in your scratchpad, in a subfolder of your own. Other illustrators may be working in the same scratchpad at the same time.

The app never shows the SVG itself. `pnpm art bake` bakes `cover.svg` and `page-*.svg` into WebP image layers in `art/baked/` (gitignored): every animated element becomes its own layer, static content goes in as few layers as possible, and page-wide textures are folded into the layers beneath them. The page component shows the result and adds the text:

```html
<app-art class="art" [art]="art" label="<the illustration description, in the book's language>" />
<p class="text top">…</p>
```

with `protected readonly art = page03;` and `import { page03 } from '../art/baked';`. The cover's `<app-art>` has no label: it is decorative, because the title next to it is real text. Run `pnpm art bake <slug>` after changing art; it fails with a clear message on anything it can't bake (see Animation).

## Page and cover files

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <!-- gradients, clipPaths, filters, patterns, reusable symbols -->
  </defs>
  <style>
    /* optional: small CSS animations, always with a reduced-motion opt-out */
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <g id="background"> <!-- sky, distant scenery --> </g>
  <g id="midground"> <!-- optional: middle distance --> </g>
  <g id="subject"> <!-- the characters and the focal object(s) --> </g>
  <g id="foreground"> <!-- optional: framing elements closest to the viewer --> </g>
  <g id="texture"> <!-- optional: one page-wide texture overlay (e.g. paper grain), always last --> </g>
</svg>
```

- **Canvas:** `viewBox="0 0 600 800"` (3:4 portrait), no `width`/`height` attributes. Art runs to the edges (full bleed).
- **Layers:** `background` and `subject` are required, `midground`, `foreground` and `texture` optional, in this order. A texture that covers the whole picture goes in `texture`, so it stays out of the silhouette render. The silhouette render shows only `subject`, so put exactly the characters and focal objects there. Inkscape users can turn the groups into layers with `inkscape:groupmode="layer"`.
- **Named groups:** inside layers, group parts with readable ids (`character`, `character-tail`, `tree-left`). Ids must be unique within the file; since each file is its own image, ids do not clash across files.
- **No text:** no `<text>`. Images cannot load the app's fonts. Lettering such as sound words belongs in the page component as HTML, or is drawn as paths.
- **Self-contained:** no `<image>`, no external `href`/`url()`, no `<script>`, no `<foreignObject>`, no event handlers. Only `#id` references.
- **Precision:** round coordinates to at most 1 decimal.
- **Size budget:** 150 KB per file. Detail comes from good shapes, not from thousands of nodes.
- **Text zone:** keep the area where the text sits (see the style guide) calm: low contrast, little detail.

## Animation

Optional and subtle: a slow sway, blinking, drifting clouds. Use CSS keyframes in the file's `<style>`, on small groups only, with `transform-box: fill-box` and an explicit `transform-origin`. Always include the reduced-motion block shown above. Renders are static, so make sure the resting frame looks right.

Each animated element is baked into an image layer that the app moves on the GPU, so the bake needs:
- only `transform` and `opacity` animated, with lengths in `px` and no `matrix()`;
- no animated element inside another animated element;
- no `transform` attribute on an animated element whose transform animates (wrap it in a `<g>`), and no rotated or stretched group around it;
- no `mix-blend-mode` inside an animated element, and only `multiply` elsewhere;
- `<use>` of content outside `<defs>` only when the copy and the original can't end up in different layers (keep reused content in `<defs>`).

Static content that an animated element can move under stays in a layer above it. Many such overlaps make many layers; keep moving parts out from under other shapes where you can.

## Character sheets

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
  <g id="background"><rect width="1200" height="800" fill="#f4f1ea"/></g>
  <g id="subject">
    <g id="pose-stand" transform="translate(200 700)"> … </g>
    <g id="pose-sit" transform="translate(600 700)"> … </g>
    <g id="expression-happy" transform="translate(…)"> … </g>
  </g>
</svg>
```

- Free `viewBox`; poses laid out side by side with room between them.
- Every pose is drawn around a local origin at the feet (0,0), so it can be copied into a page and placed with one `transform`.
- Pose ids are `pose-<name>` and expression ids `expression-<name>`; pages refer to them in their `<!-- from characters/… -->` comments.
- **Pose plus expression:** a page may combine any approved pose with any approved expression of the same character, so the face fits the moment in the text. Nothing else about a pose changes on a page except its placement (`transform`). A character generator supports this by exporting a function, e.g. `characterPose('sit', { expression: 'hopeful' })` from `generators/<name>.mjs`, that returns the pose group with its own `<defs>` and ids prefixed per variant. To make a character face the other way, use the function's `facing: 'left' | 'right'` option, which flips the pose before it is shaded. Never flip a finished pose with a negative `scale()`: that puts its shadows and highlights on the wrong side of the light. Page generators import it; the sheet is only rebuilt when the generator is run directly. Mark the result as `<!-- from characters/<name>.svg#pose-sit + expression-hopeful -->`. If a character has no such function yet, copy the pose group from the sheet unchanged with `sheetPose`.
- Sheets keep one def per line in their top-level `<defs>`, so `sheetPose` can copy exactly the defs a pose uses.
- **Manifest:** every sheet has an entry in `characters/manifest.md`, kept up to date with the sheet: how to place the character, poses, expressions, origin, facing, bounds of each pose at scale 1, and its size relative to the others. Page work reads the manifest, not the sheet.
- The style sample (`characters/style-sample.svg`) uses the page canvas (`0 0 600 800`).

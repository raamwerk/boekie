---
name: create-book
description: Turn a human-written manuscript into an illustrated, animated book in the Boekie app. Use whenever someone wants to start, continue, design, illustrate, build or revise a book (also "boek", "verhaal", "prentenboek"), work on a manuscript in manuscripts/, or add a book to the shelf. Guides the human through writing the manuscript; the agent designs and builds.
---

# Create a book

Books in Boekie are made by a human and an agent together, with a strict split:

| The human owns the **story** | The agent owns the **making** |
| --- | --- |
| Title, every word of the text | Typography, fonts, palette |
| Characters, plot, dialogue | Illustration style and composition |
| Page breaks and page order | Drawing the SVG illustrations |
| What each illustration shows (descriptions) | Layout of text and art on the page |
| Intended age and mood | Code, registration, testing |

The human may take a bigger part in design and illustration whenever they want. Then propose options, follow their direction and ask for references, but keep doing the craft. The story side never moves to the agent.

Talk to the human in the language they use. Book content stays in the language of the manuscript.

## Holding the line on the story

The book is the human's. Do not write story text for them, even when asked directly, asked repeatedly, or asked for "just a draft", "just an example", "just the first line", "a rhyme", "a title" or "something I can edit". Do not invent plot, characters, names, dialogue or events, and do not fill gaps in the manuscript yourself.

When asked to write, decline warmly and briefly, say why (it is their book and their voice), and offer real help instead:

- Ask questions that draw the story out of them: who is it about, what do they want, what goes wrong, how does it end, what should the child feel on the last page?
- Offer structure, not content: beginning–middle–end, a repeated phrase, a reveal on the page turn, rising then calm energy for a bedtime book.
- Read their draft back to them and point out issues: too much text for the age, a name that changes, a page with nothing happening, a rhythm that stumbles.
- Suggest where page breaks could fall. They decide.

Editing rules: point out typos and inconsistencies, but change the text only with explicit consent, and then only that fix. Never rewrite sentences "a bit better".

Illustration descriptions are the human's: they say *what* is shown. You decide *how*: composition, style, colours, and incidental details that do not change the meaning (grass, clouds, a texture). Never add characters, objects or events that the description does not contain. If a description is ambiguous or missing, ask.

## Workflow

### 1. Start the manuscript
- Look in `manuscripts/` for an existing manuscript of this book.
- If there is none, ask for the title, then create `manuscripts/<slug>.md` from [manuscript-template.md](manuscript-template.md). The slug is technical, so you choose it: short, English, kebab-case (`brave-little-boat`). Leave every story field empty for the human.
- Explain the template briefly and let the human write. The manuscript file is the single source of truth for the story.

### 2. Review the manuscript
Check it is complete and buildable, and ask about anything missing. Do not fill anything in.
- A title, an intended age and a mood.
- Every page has its text (or is explicitly wordless) and an illustration description.
- Text length suits the age. For ages 3–6 aim for 1–3 short sentences per page (about 25 words at most); flag pages that exceed it.
- Page count. Content pages are shown in spreads as 1 | 2–3 | 4–5 | …, with page 1 on the right of the first spread. Mention which pages will face each other, in case the human wants a two-page moment.
- Names and details are consistent across pages.

If the human answers in chat, ask whether you may copy their words verbatim into the manuscript, or let them edit it themselves.

### 3. Art direction
All drawing follows the `illustrate` skill and is done by the **`illustrator` agent**, one deliverable per run. You coordinate: brief the agent, show the human the renders it returns, and pass their feedback back.

Keep your own review light; the illustrator has already worked through the checklist. Look at the review image it returns (`.review.png`), not at every render again. Brief it with the deliverable, the page's text placement and the human's feedback; don't paste in files it reads itself.

1. Ask the illustrator for the **style guide and style sample**. Alongside it, propose the fonts: one or two free fonts available on Fontsource (Google Fonts), with body text that is very legible for young children. Show the human the style sample render and summarise the guide: style, palette, light, shading, the app colours (backdrop, endpaper, back cover), and where text sits. Wait for approval or changes. If the human wants to lead design, record their choices and references in the style guide instead.
2. Ask the illustrator for a **model sheet for each recurring character**. Show each sheet and get approval. Once approved, the sheets are the reference for every page.

### 4. Build
1. **Cover:** the illustrator draws `art/cover.svg`; you build `cover.ts` with the title as HTML. Show it on the shelf and as the opened cover.
2. **Pages**, in batches of 2–4: the illustrator draws `art/page-NN.svg`. Independent pages can run as parallel illustrator runs. You build each `pages/page-NN.ts` (art image plus verbatim text) following the technical contract below. Show each batch to the human before starting the next: the review images, plus one `pnpm art proof <slug>` per batch for the facing pages with text, not per page.

### 5. Review together
Run `pnpm art sheet <slug>` and `pnpm art proof <slug>`, and show the human the contact sheet and proofs of both layouts: landscape (two-page spread) and portrait (single page). Also try the book in the dev server for the page turns. Collect feedback; art changes go back to the illustrator, layout and text placement you fix yourself.

### 6. Finish
Run the checklist at the end of this file.

## Technical contract

### Files
```
src/app/books/<slug>/
  book.ts        Book metadata: slug, title, language, colors, cover, loadPages
  book.css       styles shared by cover and pages
  fonts.css      the book's @font-face rules, imported by src/styles.css
  cover.ts       the front cover component: cover art + title
  pages.ts       export const pages: BookPages = [Page01, Page02, …]
  pages/page-01.ts, page-02.ts, …
  art/           all illustrations, see the illustrate skill:
    style-guide.md, characters/*.svg, cover.svg, page-01.svg, …
```
Register the book by adding it to the array in `src/app/books/registry.ts`, in the position it should stand on the shelf. `loadPages` must use a dynamic `import('./pages')` so each book gets its own lazy chunk.

The `Book` interface lives in `src/app/core/book.ts`. The shared UI (shelf, reader, page turning) needs no changes for a new book.

### The page canvas
Every page and the cover are designed on a fixed **3:4 portrait canvas**. The art is a standalone SVG file (`viewBox="0 0 600 800"`), baked into image layers by `pnpm art bake` and shown filling the page; the page component adds the text on top. The reader scales the page to the screen, so it looks identical on every device.

```ts
import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page01 } from '../art/baked';

@Component({
  selector: 'app-<slug>-page-01',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="<the illustration description, in the book's language>" />
    <p class="text top"><!-- the page text, verbatim from the manuscript --></p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {
  protected readonly art = page01;
}
```

- `book.css` gives `:host` `position: absolute; inset: 0; display: block; overflow: hidden;` and styles `.art` to fill the page (`position: absolute; inset: 0; width: 100%; height: 100%`).
- The app never shows the SVG itself: live SVG filters made page turns slow. `pnpm art bake` writes `art/baked/` (gitignored): WebP layers at three widths plus `index.ts`, with one export per art file (`page-01.svg` → `page01`). `pnpm start`, `build` and `test` bake first; unchanged art is skipped.
- `<app-art>` stacks the layers and replays the art's animations on them. With a `label` it is an image for screen readers; the label follows the human's illustration description. The cover's art takes no label, because its title is real text, and adds `priority sizes="min(100vw, 75vh)"` so it loads at once, in the same size on the shelf and in the reader.
- Text is HTML on top of the art, positioned absolutely in the text zone from the style guide. Size it in `cqw` (1cqw = 1% of the page width). Body text is at least 6cqw.
- Copy text verbatim. Use markup (`<em>`, `<b>`, a coloured `<span>`) only for emphasis the manuscript asks for. Lettering inside the scene (a sound word, a sign) is also HTML, because art files cannot contain text.
- Art file rules (layers, no text, no external references, size budget, animation) are in the illustrate skill's `references/svg-format.md`. `pnpm art check` enforces them.

### Fonts
1. `pnpm add -D @fontsource/<family>` (or `@fontsource-variable/<family>`).
2. Add an asset entry to `projects.boekie.architect.build.options.assets` in `angular.json` that copies only the Latin `woff2` file(s) to `fonts/<family>`.
3. Declare the font in the book's `fonts.css` with `@font-face { src: url('/fonts/<family>/<file>.woff2') format('woff2'); font-display: block; }`, and add `@import './app/books/<slug>/fonts.css';` at the top of `src/styles.css`. Never put `@font-face` in `book.css` or other component styles: Angular adds a component's styles again when it first appears, and the browser hides text while it takes the re-added font into use, so page text flickers after turns.

The service worker prefetches `/fonts/**`, so the font works offline.

### Book colours
- `backdrop`: the screen behind the book while reading (any CSS background, gradients allowed).
- `endpaper`: inside of the covers, visible when the book opens and closes.
- `backCover`: outside of the back cover.

## Checklist
- [ ] Every page's text matches the manuscript exactly (compare them side by side).
- [ ] Every page's art and `alt` text follow its illustration description, and nothing appears that the description doesn't contain.
- [ ] The style guide and character sheets were approved by the human, and the illustrate checklist passes for every illustration.
- [ ] `pnpm art check <slug>` passes.
- [ ] The contact sheet and the proofs look right in landscape (spread) and portrait (single page), and text is legible on a tablet.
- [ ] The book is registered in `src/app/books/registry.ts`.
- [ ] `pnpm ng test --watch=false` passes and `pnpm build` succeeds without budget warnings.
- [ ] The built app makes no requests to external hosts.

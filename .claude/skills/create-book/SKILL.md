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

### 3. Propose a design
Before building, propose in chat:
- Illustration style (e.g. watercolour, paper cut-out, crayon, line art) and how it serves the mood.
- Palette with hex values, plus the three book colours: backdrop, endpaper, back cover.
- Fonts: one or two free fonts available on Fontsource (Google Fonts). Body text must be very legible for young children.
- Cover concept and where text sits on the pages.

Wait for approval or changes. If the human wants to lead design, ask for their choices and references instead.

### 4. Build
Build the cover first and show it on the shelf, then build the pages in small batches (2–4) so feedback comes early. Follow the technical contract below.

### 5. Review together
Start the dev server and check the book in both layouts: landscape (two-page spread) and portrait (single page). Check legibility, overlap of text and art, and the page turns. Share screenshots, ask for feedback and iterate.

### 6. Finish
Run the checklist at the end of this file.

## Technical contract

### Files
```
src/app/books/<slug>/
  book.ts        Book metadata: slug, title, language, colors, cover, loadPages
  book.css       @font-face rules and styles shared by cover and pages
  cover.ts       the front cover component
  art.ts         optional reusable SVG pieces (characters, defs, props)
  pages.ts       export const pages: BookPages = [Page01, Page02, …]
  pages/page-01.ts, page-02.ts, …
```
Register the book by adding it to the array in `src/app/books/registry.ts`, in the position it should stand on the shelf. `loadPages` must use a dynamic `import('./pages')` so each book gets its own lazy chunk.

The `Book` interface lives in `src/app/core/book.ts`. The shared UI (shelf, reader, page turning) needs no changes for a new book.

### The page canvas
Every page and the cover are designed on a fixed **3:4 portrait canvas**: an SVG with `viewBox="0 0 600 800"` that fills the page. The reader scales it to the screen, so a page looks identical on every device.

```ts
@Component({
  selector: 'app-<slug>-page-01',
  imports: [/* art components */],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title><!-- the illustration description, in the book's language --></title>
      …
    </svg>
    <p class="text top"><!-- the page text, verbatim from the manuscript --></p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {}
```

- `book.css` gives `:host` `position: absolute; inset: 0; display: block; overflow: hidden;` and styles `.art` to fill the page.
- Text is HTML on top of the SVG, positioned absolutely. Size it in `cqw` (1cqw = 1% of the page width). Body text is at least 6cqw.
- Copy text verbatim. Use markup (`<em>`, `<b>`, a coloured `<span>`) only for emphasis the manuscript asks for.
- Keep the text clear of the illustration's focal point, and keep enough contrast behind it.

### SVG rules
- Everything inline: no `<image>`, no external `href`s or URLs, no scripts. The app must work fully offline.
- **Ids must be unique across the whole app**, because several pages are in the DOM at once. Prefix every id with the book and page, e.g. `bb-p3-sky`, and give shared defs components a `prefix` input.
- Reusable pieces are components with an attribute selector on an SVG element (`selector: 'g[bbBoat]'`). Their templates must use the `svg:` prefix (`<svg:path …>`), because Angular cannot infer the SVG namespace inside a component template.
- The first child of each page's `<svg>` is a `<title>` that follows the human's illustration description. The cover SVG is `aria-hidden="true"` because the title is real text.
- Keep it light: prefer simple paths and gradients. SVG filters (watercolour, crayon, paper grain) are fine, but put animated elements in their own small filtered group. An animation inside a large filtered group re-renders the whole filter every frame.
- Animation is welcome but subtle: slow CSS keyframes on `transform`/`opacity`. In SVG, CSS lengths are user units, so use `px`, not `cqw`. The app already turns animations off under `prefers-reduced-motion`.

### Fonts
1. `pnpm add -D @fontsource/<family>` (or `@fontsource-variable/<family>`).
2. Add an asset entry to `projects.boekie.architect.build.options.assets` in `angular.json` that copies only the Latin `woff2` file(s) to `fonts/<family>`.
3. Declare the font in the book's `book.css` with `@font-face { src: url('/fonts/<family>/<file>.woff2') format('woff2'); font-display: block; }`.

The service worker prefetches `/fonts/**`, so the font works offline.

### Book colours
- `backdrop`: the screen behind the book while reading (any CSS background, gradients allowed).
- `endpaper`: inside of the covers, visible when the book opens and closes.
- `backCover`: outside of the back cover.

## Checklist
- [ ] Every page's text matches the manuscript exactly (compare them side by side).
- [ ] Every page has a `<title>` that follows its illustration description, and nothing appears that the description doesn't contain.
- [ ] All SVG ids are prefixed and unique.
- [ ] Looks right in landscape (spread) and portrait (single page), and text is legible on a tablet.
- [ ] The book is registered in `src/app/books/registry.ts`.
- [ ] `pnpm ng test --watch=false` passes and `pnpm build` succeeds without budget warnings.
- [ ] The built app makes no requests to external hosts.

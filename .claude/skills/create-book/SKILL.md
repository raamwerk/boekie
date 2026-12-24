---
name: create-book
description: Make an illustrated, animated book in the Boekie app, from a one-line idea or from a finished manuscript. Use whenever someone wants to start, continue, write, design, illustrate, build or revise a book (also "boek", "verhaal", "prentenboek", "ik wil een boek maken over…"), work on a manuscript in manuscripts/, or add a book to the shelf. Guides the human through writing the story and choosing the art style; the human decides, the agent proposes, drafts, designs and builds.
---

# Create a book

A Boekie book is made by a human and an agent together. **The human decides; the agent guides.** The agent asks questions, offers options to choose from, drafts when the human wants that, and does all the making (design, illustration, code). Nothing becomes part of the book without the human's approval.

Talk to the human in the language they use. Book content stays in the language of the manuscript.

## How much the human writes is their choice

Find out which way the human wants to work from how they start, and confirm it in one question when it is not obvious. They can switch at any moment ("now you write the next page", "let me write the ending myself"); follow them.

| The human starts with… | Way of working | The agent… |
| --- | --- | --- |
| An idea ("a squirrel who visits a theme park") | **Write together** | leads the writing step by step: proposes directions, characters, a page plan and text, always as options to pick from or change. |
| An idea, and wants to write it themselves | **Human writes** | does not draft story text. Asks questions that draw the story out, offers structure and craft feedback, reads drafts back. Drafts only if the human later asks for it. |
| A finished (or nearly finished) story | **Follow the manuscript** | follows it closely. Reviews it and suggests changes where something seems wrong, but changes nothing without consent. |

Whatever the way of working:
- **Ask, don't assume.** Every choice that shapes the story or the look of the book is the human's. Ask about it with a few concrete options (see *Asking questions* below) instead of deciding silently. Small craft decisions inside an approved choice (a word that scans better, the grass in the background) are yours; show them in the next draft so the human can object.
- **Their words win.** When the human writes or edits a line, keep it as written. Point out typos and inconsistencies; change their own words only with explicit consent, and then only that fix. Never rewrite their sentences "a bit better" unasked.
- **Approval before it counts.** Write agreed text, characters and decisions into the manuscript as you go, marked as draft. The manuscript only becomes final when the human approves it as a whole (step 2). Building starts from the approved manuscript.
- **The illustrator invents nothing.** Illustration descriptions say *what* is shown and are approved like the text. The illustrator decides *how* (composition, style, colour, incidental details that don't change the meaning) and never adds characters, objects or events. A gap in a description is a question for the human, not something to fill in.

## Asking questions

The human should never face a blank page, and never be stuck with only your ideas.

- Ask with the `AskUserQuestion` tool when you have it. Give **at least 3 options** that really differ (not three shades of one idea), each with a one-line explanation of what it would mean for the book, and **always add a last option of the kind "None of these: show me 3 others"** (in the human's language). Put the one you'd recommend first, marked "(aanbevolen)" / "(recommended)". Offer fewer than 3 options, or leave out "show me others", only when there truly are no more sensible choices (a yes/no, a choice between the two ways the story can end); say so in the question. The tool takes at most 4 options and adds a free-text answer by itself, so this fits exactly: 3 real options + "show me 3 others" (the free-text answer comes on top and does not count). Never offer more than 3 real options in a round; the others come when the human asks. The free-text answer is there always; mention once, early on, that they can always type their own idea, combine options or ask for new ones. Without the tool, number the options in your message and say the same. When the human asks for others, give three new ones that differ from the first three and from each other.
- **Approvals have one option.** When you ask the human to approve something (a page, a sheet, the manuscript, a style guide), the options are "Approve" (plus, where it fits, a concrete alternative you can name, such as "Approve and go on to the next batch") and the free-text answer, and the question says so: "Approve, or type what you would like changed". Never add a static "needs changes" option: it cannot say what to change. Whatever the human types is the change request; ask a follow-up only if it is unclear. Show what is to be approved (the image) with the question.
- **Show, don't describe.** Whenever the choice is visual (art style, characters, fonts, colours, palettes, light, line and texture, layout, the app colours, anything the human will *see* in the book), render an example of **every option** and show it to the human *before or together with* the question. A description alone is never enough: nobody can choose a font or a colour from its name. See *Showing visual choices* below.
- One decision per question, at most four questions at a time, and only questions whose answer changes what you do next. Questions that follow from an answer come in the next round.
- When something can be shown, show it: a short sample paragraph, a page plan, a style sample render. People choose better between examples than between descriptions. For story choices (directions, voice, titles) that means a real sample, not a label.
- After each round, say in a line or two what is now decided and what comes next, so the human always knows where the book stands.
- Respect their pace. If they say "you choose" or "just go on", pick your recommendation, say what you picked, and continue; ask again at the next decision that really matters (characters, ending, style).

## Showing visual choices

For every visual choice, make one image per option and put them in front of the human with the same labels the options carry in the question. Show the images first (or option previews in `AskUserQuestion` where they work), then ask.

- **Fonts:** a specimen of each pairing: the book's title and a few lines of its real text (a sentence from the manuscript, at the sizes the page will use) set in the candidate fonts. Install them from Fontsource as usual (see *Fonts*), write a throwaway HTML specimen page in your scratchpad (not in the book), screenshot it with the browser tools and show the screenshot. Never ask the human to pick a font from names or descriptions alone.
- **Colours and palettes:** one image per palette with swatches *and* the colours applied to a simple scene from the book (the sketch scene, or a flat mock-up of a main page), so the human sees the mood and not only hex values. Show light and the app colours (backdrop, endpaper, back cover) the same way.
- **Art style and characters:** the sketches the illustrator draws (see step 3); never choose between styles or designs in words.
- **Layout and anything else visible:** a quick mock-up of each option.

Show the images with `SendUserFile` (or in the preview pane) and look at them yourself first: if a specimen is broken or the options hardly differ, fix that before showing it. Keep them small and quick to make; they are throw-aways, so remove them once the choice is made.

## Workflow

### 1. Write the story
If the book shares characters with other books (or will), it belongs to a series: follow [references/series.md](references/series.md) as well, in every step.

Look in `manuscripts/` for an existing manuscript of this book; if there is one, read its status and notes and continue where it left off. Otherwise create `manuscripts/<slug>.md` from [manuscript-template.md](manuscript-template.md) as soon as there is a working title. The slug is technical, so you choose it: short, English, kebab-case (`squirrel-theme-park`). The manuscript is the single source of truth for the story; record decisions in its *Notes* section so a later session can pick up the thread.

Then follow [references/writing.md](references/writing.md) for the way of working the human chose: the step-by-step co-writing process, how to support a human who writes everything, how to review a finished story, and the picture-book craft that all of them rely on. Characters are worked out with [references/characters.md](references/characters.md).

Do the writing yourself, in this conversation; don't hand it to a subagent. Writing together is a long run of questions and small drafts, and a subagent can neither ask the human anything nor remember what they said in earlier rounds. So the session's model writes the story: when writing together, Opus drafts noticeably better than Sonnet; to review or support a human who writes, Sonnet is enough.

### 2. Approve the manuscript
Before anything is drawn, check that the manuscript is complete and buildable (the review list in [references/writing.md](references/writing.md)), raise anything that is missing or seems wrong, and read the whole story back to the human: text per spread, with the illustration descriptions. Ask them to approve it. Then set its status to `approved`.

Art direction and building need no more than Sonnet in this session, and the manuscript (with its *Notes*) carries everything over. If this session runs on a more expensive model, suggest continuing in a new Sonnet session from here; that also starts it without the long writing history.

Changes after approval are fine, but they go through the manuscript first (with the human's consent) and then into the book.

### 3. Art direction
Choosing the look of the book works the same way as writing: you guide, the human decides. Follow [references/art-direction.md](references/art-direction.md): a few questions with options, three style sketches to choose from, then palette, light, fonts and the app colours, written into an art brief that the human confirms. Characters follow [references/characters.md](references/characters.md): questions about their look, three sketches for each recurring character, then the model sheet.

All drawing follows the `illustrate` skill and is done by the **`illustrator` agent**, one deliverable per run. You coordinate: brief the agent, have the result reviewed, show it to the human, and pass their feedback back. Brief it with the deliverable, the approved art brief, the page's text placement and the human's feedback; don't paste in files it reads itself.

1. Ask the illustrator for three **style sketches** (parallel runs), and let the human choose (always with the option to see three others). Sketches are quick (one or two passes, no full checklist), so three of them cost about as much as one finished drawing. Then ask for the **style guide and style sample**, based on the art brief and the chosen sketch. Show the human the style sample render and summarise the guide: style, palette, light, shading, the app colours (backdrop, endpaper, back cover), and where text sits. Ask what to keep and what to change, with options where it helps (e.g. "warmer / as is / more muted"). Repeat until they approve.
2. For each recurring character: three **character sketches** (parallel runs) to choose from, then the **model sheet** from the chosen one. Show each reviewed sheet and get approval, again asking concretely what to change. Once approved, the sheets are the reference for every page.

**Review before the human sees it.** The human should judge the design, not find the errors. So every model sheet, cover and page goes to the **`art-reviewer` agent** before you offer it; sketches and text pages without figures don't.
- Start a new reviewer per drawing. Give it the slug, the art name, the approved description and what is new. Leave out the illustrator's report and your own opinion: the one who drew it sees what was meant, and a verdict passed along gets repeated.
- Send real errors back to the illustrator, with the instruction to change only those. Look at a doubt yourself, on the crop the reviewer names, and decide. Then let the same reviewer check the fixed spots.
- At most two correction rounds. If something is still wrong after that, show the drawing and say what is wrong. Never present it as faultless.
- A correction the human asked for is reviewed only where it changed. For a tiny one, comparing old and new yourself is enough.

**Accepted is good.** What the human approved is the starting point for the rest, not something to check again. A new rule or a correction applies to new work; it is not a reason to go back over accepted work. If there are concrete signs that the same error sits elsewhere, say where and offer to check it. Check only when the human agrees, and never change accepted work without their explicit approval.

**Corrections.** What the human does not mention, they like. So a correction is as small as their words:
- Brief it with their own words, the exact spot, and the sentence that everything else stays identical (*Revisions* in the `illustrate` skill). Don't add causes, solutions or improvements of your own, and don't bundle it with other work.
- A tiny, exact correction (fill a gap, remove a line) you may make yourself in the generator, following the same rules; a brief and a full run invite a redraw.
- Show the old and the new version side by side. If something else changed too, have it undone before you show it.
- If a correction made things worse, go back to the version they liked and start again from there; don't repair the failed one.

**Models.** The illustrator runs on Opus by default: a difficult page drawn on Sonnet can cost more in correction rounds than Opus costs in the first place. Pass `model: "sonnet"` when you start it only for:
- first-round style and character sketches;
- a small, exact revision that needs no judgement about form ("remove the stains", "make the grass yellow"), whichever model drew the original.

Anything that touches hands, poses, facing or how clothes sit on a body stays on Opus, also when the change looks small. So does a sketch that the human sent back because the drawing is wrong.

A resumed run keeps the model it started with. To switch models, start a **new** illustrator run and give it the files, the human's feedback and what was already tried; do not send the correction to the old run.

### 4. Choose the production approach
Once the manuscript, the art style and the characters are approved, and **before any cover or page is drawn**, ask the human how they want the pages produced. They are the ones who review, so the pace is theirs. Ask one question (`AskUserQuestion`), recommending the option that fits (a short book: everything at once; a first book in a new style: one page at a time or batches of 3):
- **One page at a time:** each page is drawn, shown and approved before the next starts.
- **Batches of 3:** three pages at a time, shown together (parallel illustrator runs), then the next three.
- **Everything at once:** all pages are drawn first and reviewed together at the end.
- **Other:** the human describes the approach (free text, e.g. "per spread", "first the pages with the main character").

Record the choice in the manuscript's *Notes* and follow it in step 5. The human can change it at any moment ("go faster now", "show me each one").

### 5. Build
1. **Cover:** the illustrator draws `art/cover.svg`; once it is reviewed (step 3), you build `cover.ts` with the title as HTML. Show it on the shelf and as the opened cover.
2. **Pages**, in the approach chosen in step 4: the illustrator draws `art/page-NN.svg`. Independent pages can run as parallel illustrator runs. You build each `pages/page-NN.ts` (art image plus verbatim text from the approved manuscript) following the technical contract below. Have each page reviewed (step 3), then show each page or batch to the human, as the approach asks, before starting the next: the review images, plus one `pnpm art proof <slug>` per batch for the facing pages with text, not per page. With *everything at once*, show the review images and proofs when all pages are done.

### 6. Review together
Run `pnpm art sheet <slug>` and `pnpm art proof <slug>`, and show the human the contact sheet and proofs of both layouts: landscape (two-page spread) and portrait (single page). Also try the book in the dev server for the page turns. Collect feedback; art changes go back to the illustrator, layout and text placement you fix yourself. Seeing the pages often prompts text changes: make them in the manuscript first, with consent, then in the page.

### 7. Finish
Run the checklist at the end of this file.

## Technical contract

### Files
Everything the user never sees is in **English**: slug, file and folder names, function and variable names, SVG ids, pose and expression names. A character with a real name keeps it as identifier (Gerard is `gerard`); a character who is only called by a common word (Vos, Haas, Opa) gets the English word (`fox`, `hare`, `grandpa`). Only the visible text is in the book's language: page text, illustration labels, the title.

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

### Text beside the art
By default the first page is on the right, facing the inside of the cover. A book with much text per picture can put the text on a page of its own, left of the art: set `firstPage: 'left'` in `book.ts` and list the pages in pairs (text, art). Such a book reads best with both pages visible, so also set `preferredOrientation: 'landscape'`: in portrait the reader then shows a page after the cover that advises turning the device. The background of a text page is `art/text-NN.svg`, shown by `pages/text-NN.ts` without a label. `it-was-a-wonder` is the example.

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
2. Declare the font in the book's `fonts.css` with `@font-face { src: url('@fontsource/<family>/files/<file>.woff2') format('woff2'); font-display: block; }` (`@fontsource-variable/…` for a variable font), one rule per Latin `woff2` file the book uses. The Angular build finds the file in `node_modules` and outputs it to `media/`, so `angular.json` needs no entry. Do not import Fontsource's own CSS: it brings in every character set and uses `font-display: swap`.
3. Import it: add `@import './app/books/<slug>/fonts.css';` at the top of `src/styles.css`. Never put `@font-face` in `book.css` or other component styles: Angular adds a component's styles again when it first appears, and the browser hides text while it takes the re-added font into use, so page text flickers after turns.

The service worker prefetches `/media/**`, so the font works offline.

### Book colours
- `backdrop`: the screen behind the book while reading (any CSS background, gradients allowed).
- `endpaper`: inside of the covers, visible when the book opens and closes.
- `backCover`: outside of the back cover.

## Checklist
- [ ] The manuscript's status is `approved`, and every page's text matches it exactly (compare them side by side).
- [ ] Every page's art and `alt` text follow its illustration description, and nothing appears that the description doesn't contain.
- [ ] The style guide, character sheets, cover and pages were approved by the human.
- [ ] `pnpm art check <slug>` passes.
- [ ] The contact sheet and the proofs look right in landscape (spread) and portrait (single page), and text is legible on a tablet.
- [ ] The book is registered in `src/app/books/registry.ts`.
- [ ] `pnpm ng test --watch=false` passes and `pnpm build` succeeds without budget warnings.
- [ ] The built app makes no requests to external hosts.

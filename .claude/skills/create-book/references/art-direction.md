# Art direction

How to arrive, together with the human, at a well-defined look for the book. Same principle as the writing: you guide with questions and options; the human decides. Because people choose better between pictures than between descriptions, the style is chosen from **three sketches**, after a few questions that set their direction. The outcome is an **art brief** in the manuscript, from which the illustrator draws the style guide and style sample.

## Before asking
- Read the approved manuscript: age, mood, settings, characters, the moments that matter most.
- Look at the books already on the shelf (`src/app/books/*/art/style-guide.md`, the *Intent* and *Palette* sections), so the options you offer can differ from them on purpose, or match them if the human wants a series.
- Keep in mind what the medium does well: the art is vector illustration (SVG, baked to images), with shapes, gradients, textures and gentle animation. It does not do photographic realism.

## Questions
**Every visual question is answered by looking.** Render each option before asking (see *Showing visual choices* in the skill): palettes as swatches applied to a scene from the book, fonts as specimens of the book's own text, the app colours as a mock-up. Every question has at least 3 options plus "none of these: show me 3 others"; only a real lack of alternatives justifies fewer.

Ask in rounds of at most four questions, using `AskUserQuestion` when you have it. Every option is shown (a rendered example) and gets a one-line description in plain words of what it looks like and what it suits ("soft, rounded shapes with grainy texture, like gouache on paper; calm and warm, good for bedtime"). Tailor the options to this story; don't offer the same menu every time. Put your recommendation first and say why it fits the story. The human can always describe what they want instead, or name a book or picture they love: then ask what they love about it, and describe that in your own words in the brief (technique, shapes, colour), without copying a particular illustrator's work.

1. **Overall feel.** What the pictures should feel like (soft and calm, bright and bold, old-fashioned and cosy) and anything the human dislikes. This sets the range for the sketches rather than choosing the style itself.
2. **Colour.** At least three palettes that fit the mood, each with a name, five or six key colours (hex) and what feeling they give (e.g. "autumn warm: ochre, rust, moss, cream, plum shadow"). Mention whether the palette changes through the story (day to night, grey to colourful at the turning point).
3. **Light.** Time of day and kind of light (bright midday, golden late afternoon, moonlight with warm lamps), and how dark the darkest pages may be for this age.
4. **Line and texture.** Outlines or none (and their colour and weight), smooth or textured surfaces, how much detail.
5. **Movement.** How much animation: none, subtle (breathing, twinkling, leaves moving) or lively.
6. **Fonts.** At least three pairings of free fonts available on Fontsource, each with a line on its character and shown as a specimen: the book's title and a few lines of its real text, in the chosen palette's colours. Body text must be very legible for young children: open shapes, a clear single-storey "a" helps, generous size. A display font for the title may have more personality.
7. **The app around the book.** The backdrop behind the book while reading, the endpaper and the back cover: show a mock-up with colours proposed from the chosen palette, offer three variants (e.g. as proposed, deeper, lighter) plus "show me others".

Skip questions the human has already answered, and the ones that matter little for this book. If they say "you choose", choose, say what you chose, and carry on.

Ask questions 1–3 (and 4 if the human has a view) before the sketches; the rest can follow once the style is chosen.

## Three style sketches
Turn the answers into **three really different directions** that all fit them: e.g. painterly with soft texture; flat cut-paper shapes with a bit of grain; ink line with watercolour-like washes; bold graphic shapes with few colours. Give each a name and a one-line description. Brief the illustrator for a **style sketch** of each (`characters/sketch-style-a.svg`, `-b`, `-c`), as three parallel runs: the same small scene from the book, with the main character roughly in it, so the only difference is the style.

Show the human the three review images with their names and ask which one to take, what to combine ("the colours of B with the lines of A"), or to see three others. If none fits, ask what is missing and brief three new ones. Then ask the remaining questions.

## Characters
Once the style is chosen, design the look of every recurring character (on more than one page) with [characters.md](characters.md): questions about their look, three sketches each, then the model sheet. A character on only one page gets one design, revised from feedback.

## The art brief
Write the decisions into the manuscript under *Art brief*: concrete words and hex values, not vague adjectives. Read it back to the human and ask them to confirm it. Then brief the illustrator for the style guide and style sample with it and the chosen sketch (step 3 of the skill); remove the style sketches and their generators once the style guide is approved.

When the style sample comes back, show it next to the chosen sketch, so the human can see whether its charm survived. Ask concretely what to change, with options where it helps ("the colours: warmer / as they are / more muted"). Update the art brief with every decision, so it stays in step with the style guide.

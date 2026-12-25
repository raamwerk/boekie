# Series

Books that share characters, places and a look. Everything shared exists once, in the series; a book holds only what is its own.

```
manuscripts/series/<series>.md     the series bible: characters, world, continuity, plans, secrets
manuscripts/<slug>.md              one book's story; its *Series* line links to the bible

src/app/series/<series>/art/       laid out like a book's art/, without cover and pages
  style-guide.md                   the look of the whole series
  characters/<name>.svg            model sheets, plus manifest.md and style-sample.svg
  generators/                      palette, characters, recurring places, sheet-pose.mjs
src/app/books/<slug>/art/          cover, pages, and characters that appear only in this book
```

A series slug is English kebab-case and never equal to a book slug.

## Rules
- **The bible holds the cards** of returning characters. The manuscript lists who appears and what is specific to that story (what they want, how they change). Update the bible with consent, like a manuscript.
- **Work out only what the current book needs.** Characters planned for later get a short note, no look and no sheet.
- **One style per series.** Art direction happens with the first book, in the series folder, and holds for all. A later book only decides what differs, such as its light, cover and app colours, recorded in its own art brief (and a short `art/style-guide.md` in the book if the illustrator needs it).
- **Grow, don't change.** New books add poses, expressions and outfits. Changing an approved look is the human's decision, because every earlier book in the series has to be redrawn with it. Page SVGs are committed, so nothing changes until its generator is run.
- **One character with two identities** is one rig with outfits (e.g. an `outfit` option on the pose function), so the body matches when the truth comes out. Until that book, text and image labels treat them as two characters. Keep the secret in the bible, under *Secrets*.
- **Continuity:** after a book is approved, note in the bible what later books must respect (who knows what, what changed in the world).

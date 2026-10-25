# Manuscripts

One Markdown file per book, written by a human: the story text, the page breaks and a description of every illustration. The agent turns a manuscript into an illustrated book in `src/app/books/<slug>/`.

Start a new book by asking the agent to create one (the `create-book` skill). It will copy the template from `.claude/skills/create-book/manuscript-template.md` to `manuscripts/<slug>.md` for you to fill in.

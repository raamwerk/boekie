# Manuscripts

One Markdown file per book: the story text, the page breaks, a description of every illustration and the art brief. A human writes it, alone or together with the agent; either way the human decides and approves it. The agent turns an approved manuscript into an illustrated book in `src/app/books/<slug>/`.

Start a new book by asking the agent to create one (the `create-book` skill). Start with anything from a one-line idea to a finished story. The agent copies the template from `.claude/skills/create-book/manuscript-template.md` to `manuscripts/<slug>.md` and fills it in with you.

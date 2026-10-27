# Boekie

A progressive web app with illustrated children's picture books, made for reading together on a tablet. The app is in Dutch.

- The shelf shows every book. Tap a cover and it grows to fill the screen. Tap again and the book opens.
- Pages turn in 3D. Tap the left or right half of the screen, swipe or drag a page, or use the arrow keys. Escape goes back to the shelf.
- In landscape the book shows two-page spreads. In portrait it shows one page at a time.
- Everything works offline after the first visit, and the app can be installed to the home screen.
- Books are code: HTML text and inline SVG illustrations, each book with its own fonts and art style. Nothing is loaded from external servers.

## Development

Requires Node 24 and pnpm.

```bash
pnpm install
```

```bash
pnpm start
```

Then open http://localhost:4200. The service worker is only active in production builds:

```bash
pnpm build
```

```bash
pnpm ng test --watch=false
```

## Making a book

Books are made together: a human writes the story (text, page breaks and illustration descriptions) in `manuscripts/`, and the agent designs and builds it. Ask Claude Code to create a book; the `create-book` skill in `.claude/skills/create-book/` guides the process.

## Deployment

The app is hosted as an Azure Static Web App and deployed by `.github/workflows/azure-static-web-apps.yml` on every push to `main`. To set it up:

1. Push this repository to GitHub.
2. Create a Static Web App in Azure (the Free plan is enough). Choose "Other" as the deployment source, so Azure doesn't generate its own workflow.
3. Copy the app's deployment token and add it to the GitHub repository as the secret `AZURE_STATIC_WEB_APPS_API_TOKEN`.

`public/staticwebapp.config.json` sets up the SPA fallback, no-cache headers for the service worker and an `X-Robots-Tag: noindex` header. Together with `robots.txt` and the robots meta tag, this keeps the app out of search engines.

## AI tooling

- `.mcp.json` configures the Angular CLI MCP server.
- `.claude/skills/` contains the official Angular agent skills (`angular-developer`, `angular-new-app`) and this project's `create-book` and `illustrate` skills.
- `.claude/agents/illustrator.md` defines the agent that draws book art, following the `illustrate` skill.
- `pnpm art` renders, checks and proofs illustrations (`scripts/art.mjs`). The proof command needs Chromium once: `pnpm exec playwright install chromium`.
- `CLAUDE.md` holds the project conventions.

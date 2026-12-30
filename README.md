# Boekie

A progressive web app with illustrated children's picture books, made for reading together on a tablet. The app is in Dutch.

Read the books at [boekie.baakman.dev](https://boekie.baakman.dev).

- The shelf shows every book. Tap a cover and it grows to fill the screen. Tap again and the book opens.
- Pages turn in 3D. Tap the left or right half of the screen, swipe or drag a page, or use the arrow keys. Escape goes back to the shelf.
- In landscape the book shows two-page spreads. In portrait it shows one page at a time.
- Everything works offline after the first visit, and the app can be installed to the home screen.
- When a new version is ready, the shelf offers to reload. The app looks for one on every start and whenever you come back to it.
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

Books are made together: the story (text, page breaks and illustration descriptions) lives in `manuscripts/`, written by a human or co-written with the agent, which guides with questions and options while the human decides. The agent then designs and builds it. Ask Claude Code to create a book; the `create-book` skill in `.claude/skills/create-book/` guides the process.

## CI/CD

Two workflows in `.github/workflows/` handle pull requests and production. `build-and-deploy.yml` builds and deploys, `close-staging.yml` cleans up:

- A push to `main` builds and deploys to production.
- A pull request against `main` (opened, updated or reopened) builds and deploys a temporary preview. Azure posts the preview URL as a comment on the PR.
- When a pull request is closed (merged or abandoned), the preview environment is deleted.
- Changes that only touch docs (`**/*.md`, `.claude/**` and `manuscripts/**`) run neither workflow. For a pull request this looks at all its changes, not just the last push.

The build job runs these steps in order, and a failure stops the job so nothing is deployed:

1. `pnpm install --frozen-lockfile`
2. `pnpm typecheck` type-checks the Node scripts in `scripts/`. Node runs them as TypeScript with the types stripped, so this is the only check of their types.
3. `pnpm art bake` bakes the book art into WebP layers. The result is cached, keyed on the SVGs and bake scripts, so only changed art is re-rendered.
4. `pnpm ng test --watch=false` runs the unit tests.
5. `pnpm art check` checks the art files.
6. `pnpm build` makes the production build.
7. The Azure action uploads `dist/boekie/browser` (the app is already built, so Azure skips its own build).
8. If the Cloudflare secrets are set, the Cloudflare CLI (`cf`) deploys the same build to Cloudflare: production on a push to `main`, otherwise a preview named `pr-<number>`, with its URL in one comment on the PR.

Things to know:

- Tests and checks run as part of the deploy job. There is no separate CI job.
- Nothing forces the checks to pass before merging. For that, enable branch protection on GitHub and require the `build_and_deploy` check. Pull requests that only touch docs don't run that check, so they would then wait for it forever: first replace the `paths-ignore` filters with a condition on the deploy step.
- Pull requests from forks don't get the deployment secret, so their deploy step fails.

## Deployment

The app is hosted as an Azure Static Web App and deployed by the workflow above. To set it up:

1. Push this repository to GitHub.
2. Create a Static Web App in Azure (the Free plan is enough). Choose "Other" as the deployment source, so Azure doesn't generate its own workflow.
3. Copy the app's deployment token and add it to the GitHub repository as the secret `AZURE_STATIC_WEB_APPS_API_TOKEN`.

`public/staticwebapp.config.json` sets up the SPA fallback, no-cache headers for the service worker and an `X-Robots-Tag: noindex` header. Together with `robots.txt` and the robots meta tag, this keeps the app out of search engines.

### Cloudflare

The app can also run on Cloudflare Workers (static files only, the Free plan is enough), next to Azure. To turn it on:

1. Create a Cloudflare account and open Workers & Pages once, so the account gets its `workers.dev` subdomain.
2. Create an API token that can only edit Workers Scripts, for this one account.
3. Add two secrets to the GitHub repository: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

Without both secrets the workflows skip Cloudflare. `cloudflare.config.ts` sets up the site and the SPA fallback. `public/_headers` sets the `X-Robots-Tag` header: keep it the same as in `staticwebapp.config.json`.

## AI tooling

- `.mcp.json` configures the Angular CLI MCP server.
- `.claude/skills/` contains the official Angular agent skills (`angular-developer`, `angular-new-app`) and this project's `create-book` and `illustrate` skills.
- `.claude/agents/illustrator.md` defines the agent that draws book art, following the `illustrate` skill.
- `pnpm art` renders, checks and proofs illustrations (`scripts/art.ts`). The proof command needs Chromium once: `pnpm exec playwright install chromium`.
- `CLAUDE.md` holds the project conventions.

## License

The code is licensed under the [MIT License](LICENSE).

The books in `src/app/books/` (stories, illustrations and art files) are not: they are © Valentijn Baakman, all rights reserved. See [src/app/books/LICENSE](src/app/books/LICENSE).

The Angular agent skills in `.claude/skills/angular-developer/` and `.claude/skills/angular-new-app/` come from [angular/skills](https://github.com/angular/skills) and keep their original license.

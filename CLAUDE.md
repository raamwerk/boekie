You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly. `OnPush` is the default in Angular v22+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

## Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`
- Use `computed()` for derived state
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized
- Prefer inline templates for small components
- Prefer Signal Forms (`@angular/forms/signals`) for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation
- When not using Signal Forms, prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- Do NOT import `CommonModule`, import only the directives and pipes the template uses, such as `AsyncPipe` or `DatePipe`
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+)
- Use the `inject()` function instead of constructor injection

## Boekie project conventions

Boekie is a PWA of illustrated children's picture books (Angular, Tailwind, hosted as an Azure Static Web App). Books are code: HTML text plus inline SVG, hardcoded in `src/app/books/`, each with its own fonts and art style.

- **Language split:** code, file names, routes, query params, docs, comments and skill names are English. Only content users see is Dutch (`<html lang="nl">`). No localization framework yet; keep identifiers language-neutral so one can be added later. This covers everything a user never sees: slugs, file and folder names, function and variable names, SVG ids and layer names, pose and expression names. A character with a real name keeps it as identifier (Gerard is `gerard`). A character who is only called by a common Dutch word (Vos, Egel, Opa) gets the English word (`fox`, `hedgehog`, `grandpa`). A Dutch name or word appears only where a user reads it: page text, the `label` of an illustration, the title, and the manuscript.
- **No type suffixes:** `shelf.ts` / `Shelf`, not `shelf.component.ts` / `ShelfComponent`.
- **Making books:** use the `create-book` skill. The human decides, the agent guides: the story (in `manuscripts/`) is written by the human or together with the agent, as the human chooses, through questions and options; the agent designs, illustrates and builds. Nothing is built from a manuscript the human has not approved.
- **Offline and private:** no runtime requests to external hosts (fonts are self-hosted via `@fontsource`). Keep the `noindex` measures in place: `public/robots.txt`, the robots meta tag in `src/index.html`, and the `X-Robots-Tag` header in both `public/staticwebapp.config.json` (Azure) and `public/_headers` (Cloudflare).
- **Native later:** no SSR and no host-specific runtime features, so the app can be wrapped (e.g. with Capacitor) later.

### Layout
- `src/app/core/`: the `Book` and `BakedArt` models, leaf layout logic (`leaves.ts`, pure and unit-tested) and the `Viewport` service (layout mode and reduced motion).
- `src/app/shelf/`: the home page. It also shows the offer to reload when a new version is ready (`AppUpdate` in `core/`, on top of `SwUpdate`).
- `src/app/book/`: the `/book/:slug` route, resolver and the page-turning `Reader`.
- `src/app/books/`: one folder per book plus `registry.ts`.
- `src/app/memory/`: the `/memory` route, a memory game with characters from the books, and its box on the shelf. `characters.ts` lists the cards; `pnpm art bake` (`scripts/bake-cards.ts`) cuts their pictures out of the approved model sheets into `baked/` (gitignored). When a new book brings new characters, add them to the list.
- `src/app/series/`: one folder per series, with the style guide, characters and generators its books share. Build-time art only; the app never imports it. See `.claude/skills/create-book/references/series.md`.

### Commands
- `pnpm start`: dev server
- `pnpm build`: production build (with service worker) to `dist/boekie/browser`
- `pnpm test --watch=false`: unit tests (Vitest)
- `pnpm typecheck`: type-checks the Node scripts in `scripts/` (TypeScript that Node runs directly with the types stripped, so `tsc` is the only check)
- `pnpm art <render|sheet|check|proof|bake>`: illustration tooling (`scripts/art.ts`). Renders art to `.art-proofs/`, checks art files, screenshots books in the reader, bakes art for the app. See the `illustrate` skill.

### Illustrations
Book art is standalone SVG in `src/app/books/<slug>/art/`, but the app never shows SVG: `pnpm art bake` (`scripts/bake.ts`) bakes every cover and page into WebP image layers, one per animated element plus static layers, in `art/baked/` (gitignored, made by `pnpm start`, `build`, `test` and CI). Cover and page components show them with `<app-art>` (`src/app/shared/art.ts`), which replays the art's CSS animations on the layers with the Web Animations API. Live SVG filters made page turns, view transitions and phones slow. All drawing follows the `illustrate` skill and is delegated to the `illustrator` agent (`.claude/agents/illustrator.md`), one deliverable per run; the one exception is the tiny correction described in the `create-book` skill. The `art-reviewer` agent reviews model sheets, covers and pages before the human sees them.

#!/usr/bin/env node
/**
 * Illustration tooling for Boekie books.
 *
 *   pnpm art render <slug> [name...] [--crop=x,y,w,h] [--full]
 *                                     Render art to one review PNG: colour, greyscale and silhouette side by side
 *                                     (+ shelf-size thumbnail for covers); --crop also renders a zoomed crop
 *                                     (canvas units) to judge detail; --full also writes each view at full size
 *   pnpm art sheet <slug>             Contact sheet of the cover and all pages (colour and greyscale)
 *   pnpm art check [slug...]          Lint art files and their wiring into page components
 *   pnpm art proof <slug>             Screenshot the book in the real reader, in spread and single layout
 *   pnpm art bake [slug...]           Bake covers and pages into the WebP layers the app shows (see scripts/bake.ts);
 *                                     without slugs also the memory cards (see scripts/bake-cards.ts)
 *
 * Art lives in src/app/books/<slug>/art/ (cover.svg, page-NN.svg, characters/*.svg,
 * and text-NN.svg: the background of a text page that faces page-NN).
 * Characters shared by a series of books live in src/app/series/<slug>/art/ (characters/*.svg);
 * `render` and `check` take a series slug too.
 * Output goes to .art-proofs/<slug>/ (gitignored).
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { Resvg } from '@resvg/resvg-js';
import type { Browser, Page } from 'playwright';
import { bake as bakeBooks } from './bake.ts';
import { bakeCards } from './bake-cards.ts';

const ROOT = process.cwd();
const APP = path.join(ROOT, 'src', 'app');
const BOOKS = path.join(APP, 'books');
const SERIES = path.join(APP, 'series');
const PROOFS = path.join(ROOT, '.art-proofs');
const CANVAS_VIEWBOX = '0 0 600 800';
const MAX_BYTES = 150 * 1024;
const MAX_CROP_RENDER = 3000;
/** Layers every page and cover must have; `midground`, `foreground` and `texture` are optional. */
const REQUIRED_LAYERS = ['background', 'subject'];
const HIDDEN_IN_SILHOUETTE = ['background', 'midground', 'foreground', 'texture'];

/** An art file of a book or series: `cover`, `page-NN`, `text-NN` or `characters/<name>`, and its path. */
interface ArtFile {
  name: string;
  path: string;
}

const commands = { render, sheet, check, proof, bake } satisfies Record<
  string,
  (args: string[]) => Promise<void>
>;

const [command, ...args] = process.argv.slice(2);
if (!command || !Object.hasOwn(commands, command)) {
  console.log(
    'Usage: pnpm art <render|sheet|check|proof|bake> ...\n' +
      '  render <slug> [name...] [--crop=x,y,w,h] [--full]  e.g. pnpm art render fox-friend page-03 --crop=200,300,200,200\n' +
      '  sheet <slug>\n' +
      '  check [slug...]\n' +
      '  proof <slug>\n' +
      '  bake [slug...]',
  );
  process.exit(command ? 1 : 0);
}
await commands[command as keyof typeof commands](args);

// ─── bake ──────────────────────────────────────────────────────────────────────

async function bake(slugs: string[]): Promise<void> {
  const selected = slugs.length ? slugs.map(requireSlug) : await bookSlugs();
  await bakeBooks(selected, { booksDir: BOOKS, launchBrowser });
  if (!slugs.length) await bakeCards({ appDir: APP, launchBrowser });
}

// ─── render ──────────────────────────────────────────────────────────────────

async function render([slug, ...rest]: string[]): Promise<void> {
  const crop = rest.find((a) => a.startsWith('--crop='))?.slice('--crop='.length);
  const full = rest.includes('--full');
  const names = rest.filter((a) => !a.startsWith('--'));
  if (crop && !/^-?[\d.]+(,-?[\d.]+){3}$/.test(crop)) {
    fail('--crop expects x,y,width,height in canvas units.');
  }
  const files = await artFiles(requireArtSlug(slug));
  const selected = names.length ? files.filter((f) => names.includes(f.name)) : files;
  if (!selected.length) fail(`No art matching ${names.join(', ') || '*'} in ${slug}.`);

  for (const file of selected) {
    const svg = await readFile(file.path, 'utf8');
    const out = path.join(PROOFS, slug, file.name);
    await mkdir(path.dirname(out), { recursive: true });
    const written: string[] = [];
    const write = async (suffix: string, png: Buffer) => {
      await writeFile(out + suffix, png);
      written.push(path.relative(ROOT, out + suffix));
    };

    await write('.review.png', reviewPng(svg, file.name === 'cover'));
    if (full) {
      await write('.png', toPng(svg, 900));
      await write('.grey.png', toPng(greyscale(svg), 900));
      if (hasLayer(svg, 'subject')) await write('.silhouette.png', toPng(silhouette(svg), 900));
      if (file.name === 'cover') await write('.thumb.png', toPng(svg, 160));
    }
    if (crop) await write('.crop.png', croppedPng(svg, crop, 900));
    console.log(written.join('\n'));
  }
}

/**
 * Colour, greyscale and silhouette in one image, so a review pass costs one
 * image instead of three. Portrait art sits side by side, landscape art
 * (character sheets) is stacked. Covers also get their shelf-size thumbnail.
 */
function reviewPng(svg: string, withThumb: boolean): Buffer {
  const [, , canvasWidth, canvasHeight] = viewBoxOf(svg);
  const portrait = canvasHeight >= canvasWidth;
  const panelWidth = portrait ? 400 : 700;
  const panelHeight = Math.round((panelWidth * canvasHeight) / canvasWidth);
  const gap = 12;
  const views = [svg, greyscale(svg)];
  if (hasLayer(svg, 'subject')) views.push(silhouette(svg));

  const images = views.map((view, i) => ({
    png: toPng(view, panelWidth),
    x: portrait ? gap + i * (panelWidth + gap) : gap,
    y: portrait ? gap : gap + i * (panelHeight + gap),
    width: panelWidth,
    height: panelHeight,
  }));
  if (withThumb) {
    const thumbWidth = 160;
    images.push({
      png: toPng(svg, thumbWidth),
      x: gap + views.length * (panelWidth + gap),
      y: gap,
      width: thumbWidth,
      height: Math.round((thumbWidth * canvasHeight) / canvasWidth),
    });
  }
  const width = Math.max(...images.map((im) => im.x + im.width)) + gap;
  const height = Math.max(...images.map((im) => im.y + im.height)) + gap;
  const composite =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    '<rect width="100%" height="100%" fill="#e9e4da"/>' +
    images
      .map(
        (im) =>
          `<image x="${im.x}" y="${im.y}" width="${im.width}" height="${im.height}" href="data:image/png;base64,${im.png.toString('base64')}"/>`,
      )
      .join('') +
    '</svg>';
  return toPng(composite, width);
}

// ─── sheet ───────────────────────────────────────────────────────────────────

async function sheet([slug]: string[]): Promise<void> {
  const files = (await artFiles(requireSlug(slug))).filter((f) => !f.name.includes('/'));
  if (!files.length) fail(`No cover or page art in ${slug}.`);

  const cell = { width: 300, height: 400, label: 34, gap: 24 };
  const columns = Math.min(5, files.length);
  const rows = Math.ceil(files.length / columns);
  const width = columns * cell.width + (columns + 1) * cell.gap;
  const height = rows * (cell.height + cell.label) + (rows + 1) * cell.gap;

  const variants: [string, (svg: string) => string][] = [
    ['', (svg) => svg],
    ['.grey', greyscale],
  ];
  for (const [suffix, transform] of variants) {
    const cells: string[] = [];
    for (const [i, file] of files.entries()) {
      const svg = transform(await readFile(file.path, 'utf8'));
      const png = toPng(svg, cell.width * 2).toString('base64');
      const x = cell.gap + (i % columns) * (cell.width + cell.gap);
      const y = cell.gap + Math.floor(i / columns) * (cell.height + cell.label + cell.gap);
      cells.push(
        `<rect x="${x}" y="${y}" width="${cell.width}" height="${cell.height}" fill="#fff"/>` +
          `<image x="${x}" y="${y}" width="${cell.width}" height="${cell.height}" href="data:image/png;base64,${png}"/>` +
          `<text x="${x}" y="${y + cell.height + 24}" font-family="Arial" font-size="18" fill="#333">${file.name}</text>`,
      );
    }
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      `<rect width="100%" height="100%" fill="#e9e4da"/>${cells.join('')}</svg>`;
    const out = path.join(PROOFS, slug, `sheet${suffix}.png`);
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, toPng(svg, width));
    console.log(path.relative(ROOT, out));
  }
}

// ─── check ───────────────────────────────────────────────────────────────────

async function check(slugs: string[]): Promise<void> {
  const selected = slugs.length ? slugs.map(requireArtSlug) : [...(await bookSlugs()), ...(await seriesSlugs())];
  const problems: string[] = [];
  let checked = 0;

  for (const slug of selected) {
    if (isBook(slug) && isSeries(slug)) problems.push(`${slug}: a book and a series share this slug`);
    const files = await artFiles(slug);
    for (const file of files) {
      checked++;
      const where = `${slug}/art/${file.name}.svg`;
      for (const problem of await checkArtFile(file)) problems.push(`${where}: ${problem}`);
    }

    if (isBook(slug)) {
      for (const problem of await checkWiring(slug, files)) problems.push(`${slug}: ${problem}`);
    } else {
      // A series has no pages: its cover and page art belongs to its books.
      for (const file of files) {
        if (!file.name.includes('/')) problems.push(`${slug}/art/${file.name}.svg: belongs in a book, not in a series`);
      }
    }
  }

  if (problems.length) {
    console.error(problems.map((p) => `✗ ${p}`).join('\n'));
    console.error(`\n${problems.length} problem(s) in ${checked} art file(s).`);
    process.exit(1);
  }
  console.log(`✓ ${checked} art file(s) OK.`);
}

async function checkArtFile(file: ArtFile): Promise<string[]> {
  const problems: string[] = [];
  const svg = await readFile(file.path, 'utf8');
  const isCanvas = !file.name.includes('/');

  const { size } = await stat(file.path);
  if (size > MAX_BYTES)
    problems.push(`${Math.round(size / 1024)} KB, budget is ${MAX_BYTES / 1024} KB`);

  try {
    new Resvg(svg);
  } catch (error) {
    problems.push(`does not parse: ${(error as Error).message}`);
    return problems;
  }

  const viewBox = svg.match(/<svg\b[^>]*\bviewBox="([^"]+)"/)?.[1];
  if (isCanvas && viewBox !== CANVAS_VIEWBOX) {
    problems.push(`viewBox must be "${CANVAS_VIEWBOX}", found "${viewBox ?? 'none'}"`);
  }
  if (isCanvas) {
    for (const layer of REQUIRED_LAYERS) {
      if (!hasLayer(svg, layer)) problems.push(`missing layer <g id="${layer}">`);
    }
  }

  const forbidden: [RegExp, string][] = [
    [/<text\b/, '<text> (letter words in the page component, or convert to paths)'],
    [/<image\b/, '<image>'],
    [/<script\b/, '<script>'],
    [/<foreignObject\b/, '<foreignObject>'],
    [/\son[a-z]+\s*=/i, 'event handler attribute'],
    [/\bhref\s*=\s*"(?!#)/, 'external href (only #fragment references are allowed)'],
    [/url\(\s*['"]?(?!#)/, 'external url() (only url(#id) is allowed)'],
    [/@import\b/, '@import'],
  ];
  for (const [pattern, label] of forbidden) {
    if (pattern.test(svg)) problems.push(`contains ${label}`);
  }

  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const duplicates = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  if (duplicates.length) problems.push(`duplicate ids: ${duplicates.join(', ')}`);

  return problems;
}

/**
 * A cover or page component that shows an art file needs that file, and an art file
 * needs a component that shows it. Components show art baked by `pnpm art bake`:
 * they import it from `art/baked` (`page-03.svg` → `page03`) and pass it to
 * `<app-art [art]="art">`. Pages give it a label for screen readers; the cover
 * and the backgrounds of text pages (`text-NN`)
 * have none, because their content is real text. Components without an art file and
 * without a reference still draw inline (not yet redrawn), so a book can switch
 * over page by page.
 */
async function checkWiring(slug: string, files: ArtFile[]): Promise<string[]> {
  const problems: string[] = [];
  const names = new Set(files.map((f) => f.name));
  const components: [string, string][] = [
    ['cover', path.join(BOOKS, slug, 'cover.ts')],
    ...(await readdirSafe(path.join(BOOKS, slug, 'pages')))
      .filter((f) => /^(page|text)-\d+\.ts$/.test(f))
      .map((f): [string, string] => [f.replace(/\.ts$/, ''), path.join(BOOKS, slug, 'pages', f)]),
  ];

  for (const [name, file] of components) {
    const source = await readFile(file, 'utf8').catch(() => null);
    if (source === null) continue;
    const src = `${name}.svg`;
    const exportName = name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
    const shown = new RegExp(`import \\{ ${exportName} \\} from '[./]*/art/baked';`).test(source);
    if (!shown) {
      if (names.has(name)) problems.push(`${path.basename(file)} does not show ${src} (import { ${exportName} } from art/baked)`);
      continue;
    }
    if (!names.has(name)) problems.push(`${path.basename(file)} shows ${src}, which is missing`);
    const art = source.match(/<app-art\b[^>]*>/)?.[0];
    if (!art || !/\[art\]="/.test(art)) {
      problems.push(`${path.basename(file)}: show the art with <app-art [art]="...">`);
      continue;
    }
    const label = art.match(/\blabel="([^"]*)"/)?.[1]?.trim();
    // The content of the cover and of text pages is real text, so their art is decorative.
    const decorative = !name.startsWith('page-');
    if (decorative && art.includes('label=')) problems.push(`${path.basename(file)}: this art takes no label`);
    if (!decorative && !label) problems.push(`${path.basename(file)}: <app-art> needs a label`);
  }
  return problems;
}

// ─── proof ───────────────────────────────────────────────────────────────────

async function proof([slug]: string[]): Promise<void> {
  requireSlug(slug);
  // Stale screenshots from a longer earlier run would mix with this one.
  await rm(path.join(PROOFS, slug, 'proof'), { recursive: true, force: true });
  await bake([]);
  const outDir = path.join(PROOFS, '.build');
  const build = spawnSync(
    `pnpm ng build --configuration development --output-path "${outDir}"`,
    { stdio: 'inherit', shell: true },
  );
  if (build.status !== 0) fail('Build failed.');

  const server = await serve(path.join(outDir, 'browser'));
  const base = `http://localhost:${(server.address() as AddressInfo).port}`;
  const browser = await launchBrowser();
  const written: string[] = [];

  try {
    for (const layout of [
      { name: 'spread', viewport: { width: 1200, height: 800 } },
      { name: 'single', viewport: { width: 768, height: 1024 } },
    ]) {
      // Reduced motion turns pages without a 3D turn. Without View Transitions
      // it does not cross-fade either: headless Chromium only renders frames
      // on demand, so a running transition can stall the next screenshot.
      const context = await browser.newContext({
        viewport: layout.viewport,
        reducedMotion: 'reduce',
      });
      await context.addInitScript(() => {
        delete (Document.prototype as Partial<Document>).startViewTransition;
      });
      const page = await context.newPage();
      await page.goto(`${base}/book/${slug}`);
      await page.waitForSelector('.leaf');

      for (let step = 0; step < 60; step++) {
        await settle(page);
        const file = path.join(
          PROOFS,
          slug,
          'proof',
          `${layout.name}-${String(step).padStart(2, '0')}.png`,
        );
        await mkdir(path.dirname(file), { recursive: true });
        await page.screenshot({ path: file, animations: 'disabled' });
        written.push(path.relative(ROOT, file));
        const finished = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('.leaf')].every(
            (leaf) => leaf.style.transform === 'rotateY(-180deg)',
          ),
        );
        if (finished) break;
        await page.keyboard.press('ArrowRight');
      }
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log(written.join('\n'));
}

/**
 * An installed Edge or Chrome runs in full headless mode, which renders frames
 * like a real browser. Playwright's bundled headless shell only renders on
 * demand and can hang on screenshots, so it is the last resort.
 *
 * The GPU stays off: baking detailed art at three times its size hung the
 * graphics driver, and with it the whole computer.
 */
async function launchBrowser(): Promise<Browser> {
  const { chromium } = await import('playwright');
  const args = ['--disable-gpu'];
  for (const channel of ['msedge', 'chrome']) {
    try {
      return await chromium.launch({ channel, args });
    } catch {
      // Not installed; try the next one.
    }
  }
  return chromium.launch({ args });
}

/** Waits until the new page is rendered: fonts and all art loaded, images decoded. */
async function settle(page: Page): Promise<void> {
  await page.waitForTimeout(100);
  await page.waitForFunction(() => [...document.images].every((img) => img.complete), null, {
    timeout: 15000,
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode().catch(() => undefined)));
  });
}

function serve(dir: string): Promise<Server> {
  const types: Record<string, string> = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.json': 'application/json',
    '.webmanifest': 'application/manifest+json',
    '.ico': 'image/x-icon',
  };
  const server = createServer(async (req, res) => {
    const url = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
    let file = path.join(dir, url);
    if (!file.startsWith(dir) || !existsSync(file) || (await stat(file)).isDirectory()) {
      file = path.join(dir, 'index.html'); // SPA fallback
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' });
    res.end(await readFile(file));
  });
  return new Promise((resolve) => server.listen(0, () => resolve(server)));
}

// ─── helpers ─────────────────────────────────────────────────────────────────

function toPng(svg: string, width: number): Buffer {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { loadSystemFonts: true, defaultFontFamily: 'Arial' },
  });
  return resvg.render().asPng();
}

function splitRoot(svg: string): { head: string; body: string; tail: string } {
  const open = svg.match(/<svg\b[^>]*>/);
  if (!open) fail('Not an SVG file.');
  const start = (open.index ?? 0) + open[0].length;
  const end = svg.lastIndexOf('</svg>');
  return { head: svg.slice(0, start), body: svg.slice(start, end), tail: svg.slice(end) };
}

/** Same drawing without colour, to judge the value (light/dark) structure. */
function greyscale(svg: string): string {
  const { head, body, tail } = splitRoot(svg);
  return (
    head +
    '<filter id="__art-grey"><feColorMatrix type="saturate" values="0"/></filter>' +
    `<g filter="url(#__art-grey)">${body}</g>` +
    tail
  );
}

/** Only the subject layer, in solid black on white, to judge whether the shapes read. */
function silhouette(svg: string): string {
  const hidden = new RegExp(`<g\\b[^>]*\\bid="(${HIDDEN_IN_SILHOUETTE.join('|')})"[^>]*>`, 'g');
  const { head, body, tail } = splitRoot(svg);
  return (
    head +
    '<rect width="100%" height="100%" fill="#fff"/>' +
    '<filter id="__art-black"><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter>' +
    `<g filter="url(#__art-black)">${body.replace(hidden, '<g id="$1" style="display:none">')}</g>` +
    tail
  );
}

/**
 * A region of the drawing ("x,y,width,height" in canvas units), zoomed to `width` px.
 * Renders the whole drawing at high resolution and cuts the region out of the
 * pixels: changing the viewBox instead makes resvg panic when a clipped shape
 * lies entirely outside the region. The full render is capped at MAX_CROP_RENDER
 * px on its long side (larger renders with filters crash resvg), so small
 * regions come out smaller than `width`.
 */
function croppedPng(svg: string, region: string, width: number): Buffer {
  const [x, y, w, h] = region.split(',').map(Number);
  const [, , canvasWidth, canvasHeight] = viewBoxOf(svg);
  const scale = Math.min(width / w, MAX_CROP_RENDER / Math.max(canvasWidth, canvasHeight));
  const image = new Resvg(svg, {
    fitTo: { mode: 'width', value: Math.round(canvasWidth * scale) },
    font: { loadSystemFonts: true, defaultFontFamily: 'Arial' },
  }).render();

  const left = Math.max(0, Math.round(x * scale));
  const top = Math.max(0, Math.round(y * scale));
  const cropWidth = Math.min(Math.round(w * scale), image.width - left);
  const cropHeight = Math.min(Math.round(h * scale), image.height - top);
  if (cropWidth <= 0 || cropHeight <= 0) fail('--crop lies outside the drawing.');

  // Read once: every read of `pixels` copies the whole image, so reading it per row takes over 20 GB.
  const { pixels } = image;
  const rows = Buffer.alloc((cropWidth * 4 + 1) * cropHeight);
  for (let row = 0; row < cropHeight; row++) {
    const from = ((top + row) * image.width + left) * 4;
    pixels.copy(rows, row * (cropWidth * 4 + 1) + 1, from, from + cropWidth * 4);
  }
  return encodePng(cropWidth, cropHeight, rows);
}

/** Minimal PNG encoder for 8-bit RGBA scanlines (each row prefixed with filter byte 0). */
function encodePng(width: number, height: number, scanlines: Buffer): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const typed = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(typed));
    return Buffer.concat([length, typed, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 6, 0, 0, 0], 8); // 8-bit RGBA, no interlace
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(scanlines)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function viewBoxOf(svg: string): number[] {
  return (svg.match(/<svg\b[^>]*\bviewBox="([^"]+)"/)?.[1] ?? CANVAS_VIEWBOX)
    .split(/[\s,]+/)
    .map(Number);
}

function hasLayer(svg: string, layer: string): boolean {
  return new RegExp(`<g\\b[^>]*\\bid="${layer}"`).test(svg);
}

/** cover, text-NN, page-NN and characters/<name> files of a book or series, in reading order. */
async function artFiles(slug: string): Promise<ArtFile[]> {
  const dir = path.join(isBook(slug) ? BOOKS : SERIES, slug, 'art');
  const top = (await readdirSafe(dir))
    .filter((f) => /^(cover|(page|text)-\d+)\.svg$/.test(f))
    .sort((a, b) => readingOrder(a) - readingOrder(b));
  const characters = (await readdirSafe(path.join(dir, 'characters')))
    .filter((f) => f.endsWith('.svg'))
    .sort()
    .map((f) => `characters/${f}`);
  return [...top, ...characters].map((f) => ({
    name: f.replace(/\.svg$/, ''),
    path: path.join(dir, f),
  }));
}

function bookSlugs(): Promise<string[]> {
  return folders(BOOKS);
}

function seriesSlugs(): Promise<string[]> {
  return folders(SERIES);
}

function isBook(slug: string): boolean {
  return existsSync(path.join(BOOKS, slug));
}

function isSeries(slug: string): boolean {
  return existsSync(path.join(SERIES, slug));
}

async function folders(dir: string): Promise<string[]> {
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
}

function requireSlug(slug: string | undefined): string {
  if (!slug || !isBook(slug)) fail(`Unknown book "${slug ?? ''}".`);
  return slug;
}

/** For commands that also work on the shared art of a series. */
function requireArtSlug(slug: string | undefined): string {
  if (!slug || !(isBook(slug) || isSeries(slug))) fail(`Unknown book or series "${slug ?? ''}".`);
  return slug;
}

async function readdirSafe(dir: string): Promise<string[]> {
  return existsSync(dir) ? readdir(dir) : [];
}

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

/** Sort key of an art file: the cover, then per number the text page and the page it faces. */
function readingOrder(file: string): number {
  const number = Number(file.match(/\d+/)?.[0] ?? -1);
  return number * 2 + (file.startsWith('page-') ? 1 : 0);
}

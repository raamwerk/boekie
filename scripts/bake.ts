/**
 * Bakes book art (SVG) into WebP image layers that the app shows with <img>.
 *
 * Live SVG with filters and masks is redrawn by the browser whenever it changes
 * size or layer (page turns, view transitions, tile eviction on phones), which
 * made the app slow. Baked images are drawn once and then only moved around.
 *
 * Every element the art animates with CSS becomes its own layer, so it can be
 * animated on the compositor. Static content between animated elements becomes
 * layers too, which keeps the paint order. Elements with
 * `mix-blend-mode: multiply` (paper textures) are folded into every layer below
 * them: multiplying is linear, so multiplying each layer gives the same result
 * as multiplying the whole picture.
 *
 * Output per book, in src/app/books/<slug>/art/baked/ (gitignored):
 *   <art>-<layer>-<width>.webp   one image per layer and width
 *   index.ts                     the layer data, imported by the cover and page components
 *   cache.json                   lets a re-bake skip unchanged art
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Browser, Page } from 'playwright';
import type { ArtMotion, BakedArt } from '../src/app/core/baked-art.ts';
import { installBaker, type BakedLayer } from './bake-browser.ts';

/** Page width in pixels for each baked size: 1.25, 2 and 3 pixels per canvas unit. */
const WIDTHS = [750, 1200, 1800];
const CANVAS = { width: 600, height: 800 };
const SCALE = WIDTHS.at(-1)! / CANVAS.width;
/** Layer boxes snap to this many pixels at the largest width, so every width crops whole pixels. */
const SNAP = 12;
const QUALITY = 0.86;
const ART_FILE = /^(cover|(page|text)-\d+)\.svg$/;

/** What cache.json keeps per art file. */
interface CachedArt {
  /** Hash of the SVG and this tool. */
  hash: string;
  layers: CachedLayer[];
}

interface CachedLayer {
  box: BakedLayer['box'];
  widths: number[];
  opacity?: number;
  motion?: ArtMotion;
}

interface BakeSettings {
  booksDir: string;
  launchBrowser: () => Promise<Browser>;
  log?: (message: string) => void;
}

export async function bake(
  slugs: string[],
  { booksDir, launchBrowser, log = console.log }: BakeSettings,
): Promise<void> {
  // Art is baked again when it or this tool changes.
  const tool = createHash('sha256');
  for (const file of ['bake.ts', 'bake-browser.ts']) tool.update(await readFile(path.join(import.meta.dirname, file)));
  const toolHash = tool.digest('hex');
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ viewport: { width: 1000, height: 1000 } });
    for (const slug of slugs) await bakeBook(page, slug, booksDir, toolHash, log);
  } finally {
    await browser.close();
  }
}

async function bakeBook(
  page: Page,
  slug: string,
  booksDir: string,
  toolHash: string,
  log: (message: string) => void,
): Promise<void> {
  const artDir = path.join(booksDir, slug, 'art');
  const outDir = path.join(artDir, 'baked');
  const names = (await readdir(artDir))
    .filter((f) => ART_FILE.test(f))
    .map((f) => f.replace(/\.svg$/, ''))
    .sort();
  if (!names.length) return;
  await mkdir(outDir, { recursive: true });
  const cachePath = path.join(outDir, 'cache.json');
  const cache: Record<string, CachedArt | undefined> = existsSync(cachePath)
    ? JSON.parse(await readFile(cachePath, 'utf8'))
    : {};
  const next: Record<string, CachedArt> = {};
  const keep = new Set(['index.ts', 'cache.json']);

  for (const name of names) {
    const svg = await readFile(path.join(artDir, `${name}.svg`), 'utf8');
    const hash = createHash('sha256').update(`${toolHash}\n${svg}`).digest('hex');
    const cached = cache[name];
    const files = (layers: CachedLayer[]) => layers.flatMap((l, i) => l.widths.map((w) => `${name}-${i}-${w}.webp`));
    if (cached?.hash === hash && files(cached.layers).every((f) => existsSync(path.join(outDir, f)))) {
      next[name] = cached;
      files(cached.layers).forEach((f) => keep.add(f));
      continue;
    }
    const started = Date.now();
    const layers = await bakeArt(page, svg, `${slug}/${name}`);
    const data: CachedLayer[] = [];
    for (const [i, layer] of layers.entries()) {
      const widths: number[] = [];
      for (const image of layer.images) {
        const file = `${name}-${i}-${image.width}.webp`;
        await writeFile(path.join(outDir, file), Buffer.from(image.data, 'base64'));
        keep.add(file);
        widths.push(image.width);
      }
      data.push({ box: layer.box, widths, opacity: layer.opacity, motion: layer.motion });
    }
    next[name] = { hash, layers: data };
    log(`baked ${slug}/${name}: ${layers.length} layers in ${((Date.now() - started) / 1000).toFixed(1)}s`);
  }

  for (const file of await readdir(outDir)) {
    if (!keep.has(file)) await rm(path.join(outDir, file));
  }
  await writeFile(cachePath, JSON.stringify(next));
  await writeFile(path.join(outDir, 'index.ts'), moduleSource(slug, next));
}

/** The generated TypeScript module with one export per art file. */
function moduleSource(slug: string, arts: Record<string, CachedArt>): string {
  const lines = [
    '// Generated by `pnpm art bake` from the SVG art next to this folder. Do not edit.',
    "import type { BakedArt } from '../../../../core/baked-art';",
    '',
  ];
  for (const [name, { layers }] of Object.entries(arts)) {
    const exportName = name.replace(/-(\w)/g, (_, c) => c.toUpperCase());
    const baked: BakedArt = {
      layers: layers.map((layer, i) => ({
        src: `books/${slug}/art/baked/${name}-${i}`,
        box: layer.box,
        widths: layer.widths,
        ...(layer.opacity !== undefined && { opacity: layer.opacity }),
        ...(layer.motion && { motion: layer.motion }),
      })),
    };
    lines.push(`export const ${exportName}: BakedArt = ${JSON.stringify(baked, null, 2)};`, '');
  }
  return lines.join('\n');
}

/** Splits one SVG into layers and renders them; the work runs in the browser (bake-browser.ts). */
async function bakeArt(page: Page, svg: string, label: string): Promise<BakedLayer[]> {
  await page.setContent(`<!doctype html><body style="margin:0">${svg}</body>`);
  await page.evaluate(installBaker);
  const options = { canvas: CANVAS, widths: WIDTHS, scale: SCALE, snap: SNAP, quality: QUALITY };
  const plan = await page.evaluate((o) => window.bakePlan(o), options);
  if ('error' in plan) throw new Error(`${label}: ${plan.error}`);
  const layers: BakedLayer[] = [];
  for (let i = 0; i < plan.layers; i++) {
    const result = await page.evaluate(([o, i]) => window.bakeLayer(o, i), [options, i] as const);
    if ('error' in result) throw new Error(`${label}: ${result.error}`);
    if (!('empty' in result)) layers.push(result);
  }
  return layers;
}

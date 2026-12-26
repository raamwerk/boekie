/**
 * Bakes the pictures of the memory game: for every picture in
 * src/app/memory/characters.ts it cuts one group out of a model sheet or page, trims it
 * to a square with a small margin and saves it as transparent WebP.
 *
 * Output in src/app/memory/baked/ (gitignored, served as /memory/):
 *   <id>-<width>.webp   one image per character and width
 *   cache.json          lets a re-bake skip unchanged cards
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Browser } from 'playwright';
import {
  CARD_WIDTHS,
  cheerPicture,
  memoryCharacters,
  type SheetPicture,
} from '../src/app/memory/characters.ts';

/** Share of the picture kept empty on every side. */
const MARGIN = 0.03;
const QUALITY = 0.88;

interface BakeCardsSettings {
  appDir: string;
  launchBrowser: () => Promise<Browser>;
  log?: (message: string) => void;
}

export async function bakeCards({
  appDir,
  launchBrowser,
  log = console.log,
}: BakeCardsSettings): Promise<void> {
  const outDir = path.join(appDir, 'memory', 'baked');
  const cachePath = path.join(outDir, 'cache.json');
  await mkdir(outDir, { recursive: true });
  const tool = await readFile(path.join(import.meta.dirname, 'bake-cards.ts'), 'utf8');
  const cache: Record<string, string | undefined> = existsSync(cachePath)
    ? JSON.parse(await readFile(cachePath, 'utf8'))
    : {};
  const next: Record<string, string> = {};
  const keep = new Set(['cache.json']);
  let browser: Browser | undefined;

  try {
    const pictures: SheetPicture[] = [...memoryCharacters, cheerPicture];
    for (const picture of pictures) {
      const { id, sheet, element, without = '', widths = CARD_WIDTHS, outline = 0 } = picture;
      const svg = await readFile(path.join(appDir, `${sheet}.svg`), 'utf8');
      const hash = createHash('sha256')
        .update([tool, widths.join(), outline, element, without, svg].join('\n'))
        .digest('hex');
      const files = widths.map((width) => `${id}-${width}.webp`);
      files.forEach((file) => keep.add(file));
      next[id] = hash;
      if (cache[id] === hash && files.every((file) => existsSync(path.join(outDir, file))))
        continue;

      browser ??= await launchBrowser();
      const page = await browser.newPage();
      await page.setContent(`<!doctype html><body style="margin:0">${svg}</body>`);
      const images = await page.evaluate(cutOut, {
        element,
        without,
        widths: [...widths],
        margin: MARGIN,
        outline,
        quality: QUALITY,
      });
      await page.close();
      if (!images)
        throw new Error(`Memory picture "${id}": #${element} not found or empty in ${sheet}.svg`);
      for (const [i, image] of images.entries()) {
        await writeFile(path.join(outDir, files[i]), Buffer.from(image, 'base64'));
      }
      log(`baked memory/${id}`);
    }
  } finally {
    await browser?.close();
  }

  for (const file of await readdir(outDir)) {
    if (!keep.has(file)) await rm(path.join(outDir, file));
  }
  await writeFile(cachePath, JSON.stringify(next));
}

interface CutOutOptions {
  element: string;
  without: string;
  widths: number[];
  margin: number;
  outline: number;
  quality: number;
}

/** Runs in the browser, so it must be self-contained. Returns base64 WebP per width. */
async function cutOut({
  element,
  without,
  widths,
  margin,
  outline,
  quality,
}: CutOutOptions): Promise<string[] | null> {
  const svg = document.querySelector('svg')!;
  const target = svg.querySelector<SVGGraphicsElement>(`[id="${element}"]`);
  if (!target) return null;
  if (without) target.querySelectorAll(without).forEach((part) => part.remove());

  // Page art moves; draw it at rest.
  const still = document.createElementNS(svg.namespaceURI, 'style');
  still.textContent = '* { animation: none !important; }';
  svg.append(still);

  // Hide everything on the sheet but the target. Definitions keep working.
  for (let node: Element = target; node !== svg; node = node.parentElement!) {
    for (const sibling of node.parentElement!.children) {
      if (sibling !== node && !/^(defs|style)$/.test(sibling.tagName)) {
        (sibling as SVGElement).style.display = 'none';
      }
    }
  }

  const draw = async (x: number, y: number, size: number, width: number) => {
    svg.setAttribute('viewBox', `${x} ${y} ${size} ${size}`);
    svg.setAttribute('width', `${width}`);
    svg.setAttribute('height', `${width}`);
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = width;
    canvas.getContext('2d')!.drawImage(image, 0, 0, width, width);
    return canvas;
  };

  /** Puts a white edge around the drawing, by stamping its silhouette in circles behind it. */
  const addOutline = (canvas: HTMLCanvasElement) => {
    const silhouette = document.createElement('canvas');
    silhouette.width = silhouette.height = canvas.width;
    const white = silhouette.getContext('2d')!;
    white.drawImage(canvas, 0, 0);
    white.globalCompositeOperation = 'source-in';
    white.fillStyle = 'white';
    white.fillRect(0, 0, canvas.width, canvas.width);
    const context = canvas.getContext('2d')!;
    context.globalCompositeOperation = 'destination-over';
    const STAMPS = 90;
    for (const reach of [1, 0.75, 0.5, 0.25]) {
      const radius = outline * canvas.width * reach;
      for (let i = 0; i < STAMPS; i++) {
        const angle = (i / STAMPS) * 2 * Math.PI;
        context.drawImage(silhouette, radius * Math.cos(angle), radius * Math.sin(angle));
      }
    }
  };

  // The geometry box includes clipped-away parts, so draw it once and trim to the visible pixels.
  const box = svg.getBBox();
  const rough = Math.max(box.width, box.height) * 1.1;
  const roughX = box.x + box.width / 2 - rough / 2;
  const roughY = box.y + box.height / 2 - rough / 2;
  const PROBE = 600;
  const probe = await draw(roughX, roughY, rough, PROBE);
  const { data } = probe.getContext('2d')!.getImageData(0, 0, PROBE, PROBE);
  let [left, top, right, bottom] = [PROBE, PROBE, -1, -1];
  for (let y = 0; y < PROBE; y++) {
    for (let x = 0; x < PROBE; x++) {
      if (data[(y * PROBE + x) * 4 + 3] < 24) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < 0) return null;

  const unit = rough / PROBE;
  const size = (Math.max(right - left, bottom - top) + 1) * unit * (1 + 2 * (margin + outline));
  const x = roughX + ((left + right + 1) / 2) * unit - size / 2;
  const y = roughY + ((top + bottom + 1) / 2) * unit - size / 2;
  const images: string[] = [];
  for (const width of widths) {
    const canvas = await draw(x, y, size, width);
    if (outline) addOutline(canvas);
    images.push(canvas.toDataURL('image/webp', quality).split(',')[1]);
  }
  return images;
}

// Copies an approved pose group out of a character sheet, unchanged, for a page that must keep exactly those lines.
//
//   import { sheetPose } from '.../series/bear-brothers/art/generators/sheet-pose.mjs';
//   sheetPose('tim-poses', 'walk', 'translate(300 700) scale(1.4)', { id: 'tim' });
//
// `sheet` is the file in ../characters without .svg. Only for characters without a pose function of their own: Tim, Benny,
// Pom and uncle Willem have `tim()`, `benny()`, `pom()` and `willem()`, which also change the face, the facing and the
// day part. The drawings of ink.mjs carry their own clip paths, so a group is complete by itself; its ids start with the id of the group, and so do those of
// the copy.
import { readFileSync } from 'node:fs';

export function sheetPose(sheet, pose, transform, { id = `${sheet}-${pose}` } = {}) {
  const svg = readFileSync(new URL(`../characters/${sheet}.svg`, import.meta.url), 'utf8');
  const from = `pose-${pose}`;
  const start = svg.indexOf(`<g id="${from}"`);
  if (start < 0) throw new Error(`${from} not found in characters/${sheet}.svg`);
  let [depth, end] = [0, -1];
  for (const m of svg.slice(start).matchAll(/<(\/?)g\b[^>]*>/g)) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) {
      end = start + m.index + m[0].length;
      break;
    }
  }
  return svg
    .slice(start, end)
    .replace(/^<g [^>]*>/, `<g id="${from}" transform="${transform}">`)
    .replaceAll(`id="${from}`, `id="${id}`)
    .replaceAll(`"#${from}`, `"#${id}`)
    .replaceAll(`url(#${from}`, `url(#${id}`);
}

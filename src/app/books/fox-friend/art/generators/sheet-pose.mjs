// Copies an approved pose group out of a character sheet, unchanged, for use in a page generator.
//
//   import { sheetPose } from './sheet-pose.mjs';
//   subj.push(sheetPose('hare', 'greet', `translate(${x} ${y}) scale(${s})`));
//
// Returns the pose group with its transform replaced, an optional new id, and a <defs> block holding exactly
// the sheet defs it refers to (followed recursively). Sheets keep one def per line in their top-level <defs>.
// Only for characters without a pose function of their own (Fox has foxPose() in fox.mjs).
import { readFileSync } from 'node:fs';

export function sheetPose(character, pose, transform, { id = `pose-${pose}` } = {}) {
  const sheet = readFileSync(new URL(`../characters/${character}.svg`, import.meta.url), 'utf8');
  const lines = sheet.slice(sheet.indexOf('<defs>') + 6, sheet.indexOf('</defs>')).split('\n').map((l) => l.trim()).filter(Boolean);

  const start = sheet.indexOf(`<g id="pose-${pose}"`);
  if (start < 0) throw new Error(`pose-${pose} not found in characters/${character}.svg`);
  let depth = 0, end = -1;
  for (const m of sheet.slice(start).matchAll(/<(\/?)g\b[^>]*>/g)) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) { end = start + m.index + m[0].length; break; }
  }
  const group = sheet.slice(start, end);

  const own = new Set([...group.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  const byId = new Map();
  for (const l of lines) for (const m of l.matchAll(/ id="([^"]+)"/g)) byId.set(m[1], l);
  const need = new Set();
  const walk = (s) => {
    for (const m of s.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) {
      if (own.has(m[1])) continue;
      const l = byId.get(m[1]);
      if (!l) throw new Error(`${character}.svg: #${m[1]} not found in the sheet's defs`);
      if (!need.has(l)) { need.add(l); walk(l); }
    }
  };
  walk(group);
  const defs = lines.filter((l) => need.has(l));

  return group.replace(
    /^<g id="[^"]*"(?: transform="[^"]*")?>/,
    `<g id="${id}" transform="${transform}">${defs.length ? `<defs>${defs.join('')}</defs>` : ''}`,
  );
}

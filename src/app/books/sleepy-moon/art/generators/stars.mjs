// Builds characters/stars.svg, the model sheet of the star characters (page 5), and exports star() for page generators.
// Run: node src/app/books/sleepy-moon/art/generators/stars.mjs [out.svg]
//
//   import { star, STAR_TWINKLE_CSS } from './stars.mjs';
//   subj.push(`<g transform="translate(410 380) scale(1.2)">${star('tilt-left', { size: 'small', light: 160, twinkle: { delay: -1.2 }, id: 'star-3' })}</g>`);
//
// Soft five-pointed stars with rounded points and a tiny face in the centre (style guide, "Characters").
// Shading follows the style guide's soft wash model; `light` is the direction from the star towards the moon,
// so stars around the moon are each lit from her side. Faces stay crisp, outside the wash filter.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { r, rng, smooth, roundForm, mark, twinkle as sparkle, washFilter } from './paint.mjs';

const OUT = process.argv[2] ?? new URL('../characters/stars.svg', import.meta.url);

// Palette (style guide): stars, moon shadow, pigment rim, glow, cheeks and features.
const C = {
  star: '#fbe9b4', starShadow: '#e9b96a', lit: '#fff6da', base: '#fbe4a2', shade: '#a58bc0', rim: '#d9975f',
  glow: '#ffe49a', halo: '#fff1c1', cheek: '#f29a8c', feature: '#33224d', mouth: '#7c3b55', glint: '#fdf3d8',
};

/** Outer radius per size; the moon's radius is 118, so 0.25, 0.32 and 0.4 of it. */
export const STAR_SIZES = { small: 30, medium: 38, large: 47 };

// Arms, clockwise from the top: [angle offset (deg), length factor]. The pose's `rot` tilts the whole star;
// the arm offsets give the gesture (lower arms as little legs, upper arms as arms).
const POSES = {
  // upright, arms a little open, legs slightly apart: calm floating
  float: { rot: 0, arms: [[0, 1], [3, 0.95], [4, 0.93], [-4, 0.93], [-3, 0.95]], face: [0, 0.05] },
  // leaning left, as if drifting towards something on the left; the trailing leg kicks out
  'tilt-left': { rot: -22, arms: [[-6, 1.02], [-9, 0.97], [12, 0.95], [-3, 0.9], [7, 0.94]], face: [-0.06, 0.05] },
  // leaning right, the leading arm reaching a little higher
  'tilt-right': { rot: 20, arms: [[5, 1.0], [-10, 0.98], [3, 0.9], [-12, 0.95], [6, 0.94]], face: [0.06, 0.05] },
};
const EXPRESSIONS = ['open', 'blink', 'smile'];

// ---------- body ----------
// The body outline, and the outer tip of each arm (for the twinkle glint).
function bodyPath(R, pose, seed) {
  const rand = rng(seed);
  const inner = R * 0.54; // chubby, soft valleys
  const tip = R * 0.25; // radius of the rounded point
  const pts = [];
  const tips = [];
  const rad = (d) => (d * Math.PI) / 180;
  pose.arms.forEach(([dA, len], i) => {
    const a = rad(-90 + i * 72 + pose.rot + dA + (rand() - 0.5) * 3);
    const L = R * len * (1 + (rand() - 0.5) * 0.04);
    const cx = Math.cos(a) * (L - tip);
    const cy = Math.sin(a) * (L - tip);
    tips.push({ x: Math.cos(a) * L, y: Math.sin(a) * L, a });
    for (const k of [-1.45, -0.75, 0, 0.75, 1.45]) {
      pts.push([cx + Math.cos(a + k) * tip, cy + Math.sin(a + k) * tip]);
    }
    const v = rad(-90 + (i + 0.5) * 72 + pose.rot + (dA + (pose.arms[(i + 1) % 5][0])) / 2);
    const vr = inner * (1 + (rand() - 0.5) * 0.06);
    pts.push([Math.cos(v) * vr, Math.sin(v) * vr]);
  });
  return { d: smooth(pts, { tension: 0.9 }), tips };
}

// ---------- face ----------
function eyesOpen(R, x, y, s = 1) {
  const rx = R * 0.08 * s;
  const ry = R * 0.104 * s;
  return [-1, 1]
    .map((side) => {
      const ex = x + side * R * 0.19;
      return (
        `<path d="${roundForm(ex, y, rx, ry, { n: 8, wobble: 0.02, seed: 2 })}" fill="${C.feature}"/>` +
        `<path d="${roundForm(ex - rx * 0.3, y - ry * 0.35, rx * 0.38, rx * 0.38, { n: 6, wobble: 0.04, seed: 5 })}" fill="${C.glint}"/>` +
        `<path d="${roundForm(ex + rx * 0.38, y + ry * 0.4, rx * 0.17, rx * 0.17, { n: 5, wobble: 0.04, seed: 6 })}" fill="${C.glint}" opacity="0.8"/>`
      );
    })
    .join('');
}
// Happy eyes: open, with the lower lid pushed up by the smile (a soft half-moon).
function eyesHappy(R, x, y) {
  const rx = R * 0.086;
  const ry = R * 0.096;
  return [-1, 1]
    .map((side) => {
      const ex = x + side * R * 0.19;
      const d =
        `M${r(ex - rx)} ${r(y + ry * 0.35)}C${r(ex - rx)} ${r(y - ry * 1.15)} ${r(ex + rx)} ${r(y - ry * 1.15)} ${r(ex + rx)} ${r(y + ry * 0.35)}` +
        `Q${r(ex)} ${r(y - ry * 0.15)} ${r(ex - rx)} ${r(y + ry * 0.35)}Z`;
      return (
        `<path d="${d}" fill="${C.feature}"/>` +
        `<path d="${roundForm(ex - rx * 0.28, y - ry * 0.42, rx * 0.34, rx * 0.34, { n: 6, wobble: 0.04, seed: 5 })}" fill="${C.glint}"/>`
      );
    })
    .join('');
}
// Closed eyes: soft downward arcs with a small lash at the outer corner.
function eyesShut(R, x, y) {
  const w = R * 0.095;
  return [-1, 1]
    .map((side) => {
      const ex = x + side * R * 0.19;
      return (
        `<path d="${mark([ex - w, y + R * 0.01], [ex + w, y + R * 0.01], R * 0.03, R * 0.032)}" fill="${C.feature}"/>` +
        `<path d="${mark([ex + side * w * 0.9, y + R * 0.02], [ex + side * w * 1.55, y + R * 0.075], side * R * 0.004, R * 0.02)}" fill="${C.feature}"/>`
      );
    })
    .join('');
}
function mouth(R, x, y, expression) {
  if (expression === 'smile') {
    const w = R * 0.11;
    const d = `M${r(x - w)} ${r(y - R * 0.01)}Q${r(x)} ${r(y + R * 0.02)} ${r(x + w)} ${r(y - R * 0.01)}Q${r(x)} ${r(y + R * 0.16)} ${r(x - w)} ${r(y - R * 0.01)}Z`;
    return `<path d="${d}" fill="${C.mouth}"/>`;
  }
  return `<path d="${mark([x - R * 0.09, y], [x + R * 0.09, y], R * 0.028, R * 0.03)}" fill="${C.mouth}"/>`;
}

/**
 * One star character as a self-contained group with its own <defs>, centred on the star's centre (0,0).
 *   pose:       'float' | 'tilt-left' | 'tilt-right'
 *   expression: 'open' | 'blink' | 'smile'
 *   size:       'small' | 'medium' | 'large' (outer radius 30, 38, 47)
 *   light:      direction from the star towards the moon, in degrees (0 = right, -90 = up); default -45 (upper right)
 *   seed:       varies the arm lengths and angles a little, so two stars with the same pose are not clones
 *   twinkle:    false, or { delay = 0, period = 5 } to let the star twinkle softly (CSS; add STAR_TWINKLE_CSS to
 *               the page's <style>): the glow swells and softens, a small cross-light glint on one arm tip
 *               flares and fades, and the star swells a touch. The eyes never change. The static frame shows the
 *               glint and the full glow.
 *   glint:      direction in degrees of the arm tip that carries the glint (the nearest tip is used); default the
 *               tip facing the light. Use it to keep the glint against open sky, off the moon and other stars.
 *   id:         prefix for every id in the group; give each star on a page its own.
 */
export function star(
  pose = 'float',
  { expression = 'open', size = 'medium', light = -45, seed, twinkle = false, glint = light, id = `star-${pose}-${expression}-${size}` } = {},
) {
  const P = POSES[pose];
  if (!P) throw new Error(`Unknown star pose "${pose}". Known: ${Object.keys(POSES).join(', ')}`);
  if (!EXPRESSIONS.includes(expression)) throw new Error(`Unknown star expression "${expression}". Known: ${EXPRESSIONS.join(', ')}`);
  const R = typeof size === 'number' ? size : STAR_SIZES[size];
  if (!R) throw new Error(`Unknown star size "${size}". Known: ${Object.keys(STAR_SIZES).join(', ')}`);
  const s = seed ?? 11 + Object.keys(POSES).indexOf(pose) * 7;
  const la = (light * Math.PI) / 180;
  const [lx, ly] = [Math.cos(la), Math.sin(la)];
  const at = (k) => `cx="${r(lx * R * k)}" cy="${r(ly * R * k)}"`;
  const { d: body, tips } = bodyPath(R, P, s);

  const defs = [
    `<radialGradient id="${id}-halo" cx="0" cy="0" r="${r(R * 2)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.halo}" stop-opacity="0.55"/><stop offset="0.3" stop-color="${C.glow}" stop-opacity="0.32"/><stop offset="0.62" stop-color="${C.glow}" stop-opacity="0.1"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="${id}-fill" ${at(0.45)} r="${r(R * 1.45)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.star}"/><stop offset="0.45" stop-color="${C.base}"/><stop offset="0.8" stop-color="${C.starShadow}"/><stop offset="1" stop-color="${C.starShadow}"/></radialGradient>`,
    `<radialGradient id="${id}-shade" ${at(0.75)} r="${r(R * 1.9)}" gradientUnits="userSpaceOnUse"><stop offset="0.45" stop-color="${C.shade}" stop-opacity="0"/><stop offset="0.75" stop-color="${C.shade}" stop-opacity="0.45"/><stop offset="1" stop-color="${C.shade}" stop-opacity="0.62"/></radialGradient>`,
    `<radialGradient id="${id}-lit" ${at(0.62)} r="${r(R * 0.75)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.lit}" stop-opacity="1"/><stop offset="0.6" stop-color="${C.lit}" stop-opacity="0.45"/><stop offset="1" stop-color="${C.lit}" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="${id}-cheek"><stop offset="0" stop-color="${C.cheek}" stop-opacity="0.85"/><stop offset="0.5" stop-color="${C.cheek}" stop-opacity="0.45"/><stop offset="1" stop-color="${C.cheek}" stop-opacity="0"/></radialGradient>`,
    `<path id="${id}-shape" d="${body}"/>`,
    `<clipPath id="${id}-clip"><use href="#${id}-shape"/></clipPath>`,
    washFilter(`${id}-wash`, { scale: 2.5, blur: 0.4, seed: 8, region: [r(-R * 1.4), r(-R * 1.4), r(R * 2.8), r(R * 2.8)] }),
    ...(twinkle
      ? [`<radialGradient id="${id}-glint-glow"><stop offset="0" stop-color="${C.halo}" stop-opacity="0.85"/><stop offset="0.35" stop-color="${C.glow}" stop-opacity="0.35"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>`]
      : []),
  ];

  // Face: centred, a touch low, turned with the tilt.
  const fx = R * P.face[0];
  const fy = R * P.face[1];
  const ey = fy - R * 0.02;
  const eyes = expression === 'blink' ? eyesShut(R, fx, ey) : expression === 'smile' ? eyesHappy(R, fx, ey) : eyesOpen(R, fx, ey);
  // While shut the glow is dimmer.
  const haloOpacity = expression === 'blink' ? ' opacity="0.7"' : '';
  // Twinkle: the glow, the body with its face, and the glint each get their own animation (siblings, so they bake
  // as separate layers). They share one period and delay, so the star brightens as one.
  let glow = '';
  let pulse = '';
  let glintMark = '';
  if (twinkle) {
    const { delay = 0, period = 5 } = twinkle === true ? {} : twinkle;
    const t = ` style="animation-duration:${period}s;animation-delay:${r(delay)}s"`;
    glow = ` class="star-glow"${t}`;
    pulse = ` class="star-pulse"${t}`;
    // The glint sits on the point of the chosen arm, half against the sky, tilted a little off upright.
    const ga = (glint * Math.PI) / 180;
    const tip = tips.reduce((best, k) => (Math.cos(k.a - ga) > Math.cos(best.a - ga) ? k : best));
    const [gx, gy] = [tip.x * 0.97, tip.y * 0.97];
    const vary = rng(s * 13 + 7); // glint size and tilt differ per star
    glintMark =
      `<g class="star-glint"${t} opacity="0.9">` +
      `<path d="${roundForm(gx, gy, R * 0.34, R * 0.34, { n: 7, wobble: 0.06, seed: s + 3 })}" fill="url(#${id}-glint-glow)"/>` +
      `<path d="${sparkle(gx, gy, R * (0.37 + vary() * 0.1), -Math.PI / 2 + (vary() - 0.5) * 0.5)}" fill="${C.glint}"/>` +
      `</g>`;
  }
  const face =
    `<g id="${id}-face" transform="rotate(${r(P.rot * 0.8)})">` +
    `<path d="${roundForm(fx - R * 0.3, fy + R * 0.1, R * 0.12, R * 0.08, { n: 8, wobble: 0.05, seed: 9 })}" fill="url(#${id}-cheek)"/>` +
    `<path d="${roundForm(fx + R * 0.3, fy + R * 0.1, R * 0.12, R * 0.08, { n: 8, wobble: 0.05, seed: 10 })}" fill="url(#${id}-cheek)"/>` +
    eyes +
    mouth(R, fx, fy + R * 0.13, expression) +
    `</g>`;

  const bodyAndFace =
    `<g id="${id}-body" filter="url(#${id}-wash)">` +
    `<use href="#${id}-shape" fill="url(#${id}-fill)"/>` +
    `<g clip-path="url(#${id}-clip)">` +
    `<use href="#${id}-shape" fill="url(#${id}-shade)"/>` +
    `<use href="#${id}-shape" fill="url(#${id}-lit)"/>` +
    // pigment pooling: a thin warm band just inside the edge
    `<use href="#${id}-shape" fill="none" stroke="${C.rim}" stroke-width="${r(R * 0.09)}" stroke-opacity="0.35"/>` +
    `</g></g>` +
    face;

  return (
    `<g id="${id}"><defs>${defs.join('')}</defs>` +
    `<path id="${id}-glow" d="${roundForm(0, 0, R * 2, R * 2, { n: 9, wobble: 0.05, seed: s })}" fill="url(#${id}-halo)"${glow}${haloOpacity}/>` +
    (twinkle ? `<g${pulse}>${bodyAndFace}</g>` : bodyAndFace) +
    glintMark +
    `</g>`
  );
}

/**
 * CSS for stars made with `twinkle`: a soft, smooth sparkle with no on/off. The glow swells and softens, the glint
 * grows, turns a little and fades, and the star swells by 3.5%. Only transform and opacity, so it bakes.
 */
export const STAR_TWINKLE_CSS =
  `.star-glow,.star-pulse,.star-glint{transform-box:fill-box;transform-origin:center;animation-iteration-count:infinite;animation-timing-function:ease-in-out}` +
  `.star-glow{animation-name:star-glow}.star-pulse{animation-name:star-pulse}.star-glint{animation-name:star-glint}` +
  `@keyframes star-glow{0%,100%{opacity:0.72;transform:scale(0.94)}50%{opacity:1;transform:scale(1.05)}}` +
  `@keyframes star-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}` +
  `@keyframes star-glint{0%,18%{opacity:0;transform:scale(0.4) rotate(-25deg)}50%{opacity:1;transform:scale(1) rotate(0deg)}82%,100%{opacity:0;transform:scale(0.4) rotate(20deg)}}` +
  `@media (prefers-reduced-motion: reduce){.star-glow,.star-pulse,.star-glint{animation:none!important}}`;

// ---------- the model sheet (only when run directly) ----------
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const W = 1000;
  const H = 680;
  const groups = [
    // poses at scale 1, all medium, open eyes
    `<g id="pose-float" transform="translate(170 170)">${star('float', { id: 'float' })}</g>`,
    `<g id="pose-tilt-left" transform="translate(380 170)">${star('tilt-left', { id: 'tilt-left' })}</g>`,
    `<g id="pose-tilt-right" transform="translate(590 170)">${star('tilt-right', { id: 'tilt-right' })}</g>`,
    // size variants
    `<g id="size-small" transform="translate(760 175)">${star('tilt-left', { size: 'small', expression: 'blink', seed: 31, id: 'small' })}</g>`,
    `<g id="size-large" transform="translate(890 160)">${star('float', { size: 'large', expression: 'smile', seed: 5, id: 'large' })}</g>`,
    // expressions, close up (scale 2.6)
    ...EXPRESSIONS.map(
      (e, i) => `<g id="expression-${e}" transform="translate(${200 + i * 300} 480) scale(2.4)">${star('float', { expression: e, id: `expr-${e}` })}</g>`,
    ),
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
<!-- Star characters model sheet. Origin at the star's centre (0,0); radius 38 (medium) at scale 1. Light from the upper right (option light). -->
<g id="background"><rect width="${W}" height="${H}" fill="#1b2869"/></g>
<g id="subject">
${groups.join('\n')}
</g>
</svg>
`;
  writeFileSync(OUT, svg);
  console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
}

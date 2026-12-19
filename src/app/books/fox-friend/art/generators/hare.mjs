// Generator for src/app/books/fox-friend/art/characters/hare.svg
import { writeFileSync } from 'node:fs';

const OUT = process.argv[2] ?? new URL('../characters/hare.svg', import.meta.url);

// palette (style guide)
const C = {
  fur: '#b9a48c', furSh: '#8c7a6c', cream: '#f6e8d2', creamSh: '#cdb9bf', ear: '#e8c4bf',
  rose: '#e48f8a', roseSh: '#b5677a', dark: '#2e2a38', furDark: '#3d2b35', hi: '#fbf4e6',
  tint: '#5b4f7a', contact: '#3a3350', bg: '#f4f1ea',
};

// ── geometry ──
const mul = (a, b) => [
  a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5],
];
const T = (x, y) => [1, 0, 0, 1, x, y];
const R = (deg) => { const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, 0, 0]; };
const S = (sx, sy = sx) => [sx, 0, 0, sy, 0, 0];
const I = [1, 0, 0, 1, 0, 0];
const chain = (...ms) => ms.reduce((acc, m) => mul(acc, m), I);
const f = (n) => { const v = Math.round(n * 10) / 10; return Object.is(v, -0) ? '0' : String(v); };

/** Transform an absolute path (M/L/C/S/Q/Z only) by matrix m. */
function tf(d, m = I) {
  const toks = d.match(/[MLCSQZ]|-?\d*\.?\d+/g);
  let out = [], nums = [];
  const flush = () => { for (let i = 0; i < nums.length; i += 2) { const x = nums[i], y = nums[i + 1]; out.push(f(m[0] * x + m[2] * y + m[4]) + ' ' + f(m[1] * x + m[3] * y + m[5])); } nums = []; };
  for (const t of toks) { if (/[A-Z]/.test(t)) { flush(); out.push(t); } else nums.push(+t); }
  flush();
  return out.join(' ').replace(/ ?([MLCSQZ]) ?/g, '$1').replace(/^M/, 'M');
}
const shift = (d, [dx, dy]) => tf(d, T(dx, dy));

// ── output building ──
let defs = [];
let uid = 0;
/** A form in one base colour with an evenodd shadow crescent clipped to it, plus extra content inside the clip. */
function form(name, d, fill, shade, sh, inner = '') {
  const id = `${name}-${++uid}`;
  defs.push(`<path id="${id}" d="${d}"/><clipPath id="${id}-c"><use href="#${id}"/></clipPath>`);
  let s = `<use href="#${id}" fill="${fill}"/>`;
  const body = (shade ? `<path d="${d}${shift(d, sh)}" fill-rule="evenodd" fill="${shade}"/>` : '') + (typeof inner === 'function' ? inner(id, d) : inner);
  if (body) s += `<g clip-path="url(#${id}-c)">${body}</g>`;
  return s;
}
/** A secondary colour region (cream, pink) inside a form, with its own crescent from the parent form. */
function region(name, d, fill, shade, parentD, sh) {
  const id = `${name}-${++uid}`;
  defs.push(`<clipPath id="${id}-c"><path d="${d}"/></clipPath>`);
  return `<path d="${d}" fill="${fill}"/>` + (shade ? `<path d="${parentD}${shift(parentD, sh)}" fill-rule="evenodd" fill="${shade}" clip-path="url(#${id}-c)"/>` : '');
}
const stroke = (d, col, w, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${op ? ` opacity="${op}"` : ''}/>`;
const ao = (d, op = 0.3) => `<path d="${d}" fill="${C.tint}" opacity="${op}" style="mix-blend-mode:multiply"/>`;

// ── head (head-local, centre at 0,0, facing left) ──
const HEAD = 'M4 -34 C-14 -34 -29 -26 -37 -14 C-42 -7 -47 -1 -46 6 C-45 13 -40 17 -33 18 C-28 28 -15 33 -2 33 C8 33 15 36 23 38 C21 33 24 28 30 22 C37 13 38 -2 33 -14 C28 -27 18 -34 4 -34 Z';
const MUZZLE = 'M-56 -8 C-46 -8 -38 -6 -34 -1 C-30 -5 -22 -5 -18 2 C-14 9 -18 17 -26 20 C-22 25 -18 32 -16 40 L-60 40 Z';
const EAR = 'M-11 4 C-17 -22 -19 -52 -12 -73 C-8 -85 -1 -91 5 -90 C11 -88 15 -77 15 -60 C15 -38 13 -15 9 4 Z';
const EAR_IN = 'M-6 -4 C-11 -24 -13 -50 -8 -68 C-5 -77 -1 -81 2 -80 C5 -77 7 -64 6 -48 C5 -30 3 -14 1 -4 Z';
const EAR_FLY = 'M-11 4 C-15 -22 -14 -48 -4 -66 C4 -80 18 -90 31 -91 C35 -89 33 -83 27 -78 C17 -70 12 -50 12 -30 C12 -16 10 -4 9 4 Z';
const EAR_FLY_IN = 'M-6 -4 C-10 -22 -9 -46 -1 -62 C6 -74 16 -82 24 -84 C20 -76 10 -66 7 -48 C6 -32 4 -16 2 -4 Z';
const EAR_BENT = 'M-11 4 C-16 -18 -17 -38 -13 -50 C-20 -48 -30 -44 -38 -40 C-44 -38 -47 -44 -42 -48 C-30 -58 -14 -68 0 -68 C10 -66 14 -50 14 -32 C14 -18 12 -6 9 4 Z';
const EAR_BENT_IN = 'M-6 -4 C-10 -20 -11 -36 -8 -47 C-4 -52 4 -52 7 -44 C8 -30 5 -14 1 -4 Z';
const EYE = 'M7 0 C7 -7 -1 -10 -5 -4 C-8 1 -5 9 1 9 C5 9 7 5 7 0 Z';
const EYE_HI = 'M-1 -3 C0 -5 3 -5 3 -2 C3 0 0 0 -1 -3 Z';

const EARS = {
  up: { shape: EAR, inner: EAR_IN },
  fly: { shape: EAR_FLY, inner: EAR_FLY_IN },
  bent: { shape: EAR_BENT, inner: EAR_BENT_IN },
};

function ear(m, kind, far) {
  const e = EARS[kind];
  const d = tf(e.shape, m), din = tf(e.inner, m);
  const fill = far ? C.furSh : C.fur;
  return form('ear', d, fill, far ? null : C.furSh, [4, -6], (id) => {
    let s = `<path d="${din}" fill="${C.ear}"/>`;
    // shadow inside the cup, under the back rim
    s += `<path d="${din}${tf(e.inner, mul(T(-3.5, 2.5), m))}" fill-rule="evenodd" fill="${C.roseSh}" opacity="0.3" clip-path="url(#${id}-c)"/>`;
    if (far) s += `<path d="${d}" fill="${C.tint}" opacity="0.2" style="mix-blend-mode:multiply"/>`;
    return s;
  });
}

/**
 * Head with ears. m places the head in pose space.
 * opts: mood ('friendly'|'happy'|'curious'), ears: {near:[kind, x, y, rot], far:[kind, x, y, rot]}
 */
function head(m, opts) {
  const { mood = 'friendly', ears } = opts;
  let s = '';
  const [fk, fx, fy, fr] = ears.far, [nk, nx, ny, nr] = ears.near;
  s += ear(mul(m, chain(T(fx, fy), R(fr))), fk, true);
  s += ear(mul(m, chain(T(nx, ny), R(nr))), nk, false);
  const hd = tf(HEAD, m), mz = tf(MUZZLE, m);
  s += form('head', hd, C.fur, C.furSh, [4, -5], () => region('muzzle', mz, C.cream, C.creamSh, hd, [4, -5]));
  // face
  const P = (d) => tf(d, m);
  const nose = 'M-47 -1 C-44 -4 -39 -3 -39 1 C-39 4 -42 6 -44 6 C-47 5 -48 2 -47 -1 Z';
  if (mood === 'happy') {
    s += stroke(P('M-15 -5 C-11 -11 -3 -11 1 -5'), C.dark, 2.8);
    s += stroke(P('M-36 -7 C-34 -10 -30 -10 -29 -7'), C.dark, 2.2);
    s += `<path d="${P('M-43 9 C-41 16 -33 18 -28 11 C-33 12 -39 12 -43 9 Z')}" fill="${C.furDark}"/>`;
    s += `<path d="${P('M-40 13 C-37 16 -33 16 -31 13 C-34 13 -37 13 -40 13 Z')}" fill="${C.rose}"/>`;
    s += stroke(P('M-15 -19 C-10 -23 -2 -23 3 -20'), C.furSh, 2);
    s += stroke(P('M-15 10 C-10 13 -3 13 1 11'), C.rose, 3.4, 0.6);
  } else {
    const big = mood === 'curious' ? 1.08 : 1;
    s += `<path d="${P(tf(EYE, chain(T(-6, -6), S(big))))}" fill="${C.dark}"/>`;
    s += `<path d="${P(tf(EYE, chain(T(-33, -9), S(0.55, 0.7))))}" fill="${C.dark}"/>`;
    s += `<path d="${P(tf(EYE_HI, chain(T(-5, -7), S(big))))}" fill="${C.hi}"/>`;
    s += `<path d="${P(tf(EYE_HI, chain(T(-32.5, -10.5), S(0.6))))}" fill="${C.hi}"/>`;
    if (mood === 'curious') {
      s += stroke(P('M-16 -24 C-11 -29 -3 -29 2 -25'), C.furSh, 2);
      s += stroke(P('M-39 11 C-37 13 -34 13 -33 11'), C.furDark, 1.6);
    } else {
      s += stroke(P('M-15 -20 C-10 -24 -2 -24 3 -21'), C.furSh, 2);
      s += stroke(P('M-42.6 9 C-40 12.5 -35 12.5 -32 9.5'), C.furDark, 1.6) + stroke(P('M-42.6 9 C-44 10.5 -46 10.5 -47.5 9.5'), C.furDark, 1.4);
    }
    s += stroke(P('M-15 10 C-10 13 -3 13 1 11'), C.rose, 3, 0.5);
  }
  s += `<path d="${P(nose)}" fill="${C.roseSh}"/>`;
  s += stroke(P('M-43.5 5.5 C-43 7 -43.2 8 -42.6 9'), C.furDark, 1.4);
  return s;
}

function contact(cx, w, h = 11) {
  const id = `contact-${++uid}`;
  defs.push(`<radialGradient id="${id}" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${cx} 0) scale(${w / 2} ${h})"><stop offset="0" stop-color="${C.contact}" stop-opacity="0.5"/><stop offset="0.55" stop-color="${C.contact}" stop-opacity="0.2"/><stop offset="1" stop-color="${C.contact}" stop-opacity="0"/></radialGradient>`);
  const x0 = cx - w / 2, x1 = cx + w / 2;
  return `<path d="M${f(x0)} 0 C${f(x0)} ${-h} ${f(x1)} ${-h} ${f(x1)} 0 C${f(x1)} ${h} ${f(x0)} ${h} ${f(x0)} 0 Z" fill="url(#${id})"/>`;
}

const TAIL = 'M-2 -12 C0 -22 12 -24 16 -16 C22 -16 26 -8 22 -2 C26 4 20 12 14 10 C10 16 0 14 0 8 C-6 6 -7 -6 -2 -12 Z';
const tail = (m) => { const d = tf(TAIL, m); return form('tail', d, C.cream, C.creamSh, [3, -5]); };

// ── poses ──
function poseSit() {
  let s = contact(8, 150);
  s += tail(T(56, -24));
  const fleg = 'M-36 -60 C-22 -58 -18 -42 -20 -26 C-21 -16 -20 -8 -16 -4 C-11 -1 -12 3 -20 3 L-36 3 C-43 3 -44 -3 -40 -8 C-38 -18 -42 -40 -36 -60 Z';
  s += form('leg', tf(fleg, T(13, -1)), C.furSh, null);
  const body = 'M-26 -100 C-40 -88 -48 -66 -46 -44 C-44 -24 -34 -8 -16 -4 C4 -1 34 -2 50 -10 C64 -18 68 -44 60 -64 C52 -86 30 -104 6 -108 C-8 -110 -18 -106 -26 -100 Z';
  const belly = 'M-24 -104 C-40 -88 -50 -64 -46 -42 C-43 -24 -34 -10 -18 -4 C-24 -22 -28 -44 -22 -66 C-18 -82 -16 -94 -24 -104 Z';
  s += form('body', body, C.fur, C.furSh, [3, -8], () => region('belly', belly, C.cream, C.creamSh, body, [3, -8]));
  const foot = 'M50 -12 C56 -6 54 1 46 1 L-18 1 C-28 1 -31 -5 -26 -9 C-20 -13 -4 -13 14 -14 C28 -15 42 -18 50 -12 Z';
  const haunch = 'M4 -58 C16 -78 46 -78 58 -56 C68 -36 60 -12 40 -8 C22 -4 6 -12 0 -28 C-3 -38 -1 -50 4 -58 Z';
  s += ao('M2 -30 C6 -14 22 -4 40 -6 C30 -2 12 -4 4 -14 Z', 0.35);
  s += form('foot', foot, C.fur, C.furSh, [5, -3]);
  s += form('haunch', haunch, C.fur, C.furSh, [3, -7]);
  s += form('leg', fleg, C.fur, C.furSh, [5, -1]);
  s += head(chain(T(-26, -132), R(-4)), { mood: 'friendly', ears: { far: ['up', -8, -30, 4], near: ['up', 10, -28, 14] } });
  return s;
}

function poseGreet() {
  let s = contact(30, 170);
  // far hind leg pushing off behind (heel up)
  const fhind = 'M40 -44 C58 -44 76 -36 86 -28 C92 -24 92 -18 86 -14 C80 -8 74 -2 66 1 L50 1 C48 -3 56 -6 64 -10 C70 -14 74 -18 72 -22 C62 -24 48 -26 38 -30 Z';
  s += form('leg', fhind, C.furSh, null);
  // far front leg reaching to the ground
  const ffront = 'M-22 -100 C-10 -88 -12 -70 -24 -58 C-30 -52 -34 -46 -36 -36 C-38 -24 -38 -12 -36 -6 C-34 -2 -30 0 -32 3 L-56 3 C-62 3 -62 -3 -56 -6 C-52 -10 -52 -22 -54 -36 C-56 -50 -56 -66 -50 -80 C-46 -92 -36 -102 -22 -100 Z';
  s += form('leg', ffront, C.furSh, null);
  s += tail(chain(T(60, -58), R(-20)));
  const body = 'M-30 -128 C-46 -114 -52 -90 -44 -70 C-36 -50 -18 -32 0 -24 C18 -16 44 -16 56 -30 C68 -46 64 -70 48 -86 C34 -100 18 -126 6 -142 C-4 -148 -22 -140 -30 -128 Z';
  const belly = 'M-28 -132 C-46 -116 -54 -92 -46 -70 C-38 -50 -20 -34 0 -24 C-12 -40 -20 -58 -22 -80 C-24 -100 -18 -118 -28 -132 Z';
  s += form('body', body, C.fur, C.furSh, [3, -8], () => region('belly', belly, C.cream, C.creamSh, body, [3, -8]));
  const foot = 'M44 -20 C52 -12 50 1 42 1 L-14 1 C-24 1 -26 -6 -20 -9 C-12 -12 4 -12 18 -14 C30 -16 38 -24 44 -20 Z';
  const haunch = 'M14 -62 C30 -78 58 -70 62 -48 C66 -28 52 -14 34 -14 C18 -14 6 -24 4 -38 C3 -48 6 -56 14 -62 Z';
  s += form('foot', foot, C.fur, C.furSh, [5, -3]);
  s += form('haunch', haunch, C.fur, C.furSh, [3, -7]);
  // raised waving paw, built on a rabbit forelimb: shoulder tucked under the chin, upper arm down and forward
  // to an elbow at the front of the chest, forearm up and forward (elbow flexed), and the paw hanging slightly
  // forward from a relaxed wrist (a rabbit's wrist folds the paw down, never up). Drawn after the head: the
  // shoulder's top edge rises gently under the jaw, so it covers only the jaw's back corner and the jaw shadow
  // tapers out into the shoulder instead of ending in a hard point.
  const arm = 'M1 -128 C-12 -126 -24 -119 -32 -113 C-38 -108 -42 -100 -45 -95 C-48 -94 -52 -96 -56 -100 C-64 -109 -75 -121 -84 -129 C-88 -133 -96 -134 -104 -133 C-111 -132 -117.5 -128.5 -118 -122.5 C-118.5 -116.5 -113 -114 -107 -114 C-102 -114 -98 -115 -95 -118 C-84 -106 -67 -89 -56 -78 C-52 -73 -48 -69 -43 -70 C-36 -72 -24 -80 -14 -86 C-6 -90 4 -104 0 -123 Z';
  s += head(chain(T(-34, -146), R(10)), { mood: 'friendly', ears: { far: ['up', -8, -30, 12], near: ['up', 10, -28, 26] } });
  s += form('arm', arm, C.fur, C.furSh, [5, -2]);
  s += stroke('M-117.6 -125.5 C-115.5 -125 -113.5 -124.6 -111.5 -124.3', C.furSh, 1.8) + stroke('M-117.6 -119.5 C-115.5 -119.6 -113.5 -119.8 -111.5 -120.2', C.furSh, 1.8);
  return s;
}

function posePlay() {
  let s = contact(10, 190, 9);
  const lift = T(0, -18);
  const P = (d) => tf(d, lift);
  const fhind = 'M48 -90 C72 -84 92 -70 104 -60 C112 -54 118 -52 126 -52 C138 -52 150 -50 158 -46 C164 -43 164 -36 156 -35 C144 -34 130 -36 118 -38 C108 -38 98 -36 92 -42 C80 -50 64 -58 46 -66 Z';
  s += form('leg', P(tf(fhind, chain(T(-4, 6), T(60, -70), R(9), T(-60, 70)))), C.furSh, null);
  // far front leg reaching forward under the near one (a full limb to the paw, staggered behind it)
  const ffront = 'M-22 -76 C-34 -72 -48 -62 -60 -52 C-68 -45 -76 -38 -84 -34 C-90 -32 -96 -31 -100 -28 C-104 -25 -102 -20 -96 -20 C-90 -20 -84 -22 -78 -24 C-66 -30 -52 -40 -40 -48 C-32 -52 -24 -56 -18 -60 C-12 -66 -14 -74 -22 -76 Z';
  s += form('leg', P(ffront), C.furSh, null);
  const body = 'M-46 -104 C-60 -98 -70 -82 -64 -66 C-58 -54 -42 -50 -26 -54 C-8 -58 10 -62 28 -60 C46 -58 74 -58 86 -76 C94 -94 84 -114 62 -118 C40 -122 18 -116 -4 -114 C-22 -112 -36 -110 -46 -104 Z';
  const belly = 'M-68 -84 C-66 -64 -50 -52 -30 -54 C-10 -58 8 -62 26 -61 C8 -66 -10 -64 -26 -62 C-42 -62 -58 -70 -68 -84 Z';
  s += form('tail', tf(TAIL, mul(lift, chain(T(86, -102), R(30)))), C.cream, C.creamSh, [3, -5]);
  s += form('body', P(body), C.fur, C.furSh, [3, -8], () => region('belly', P(belly), C.cream, C.creamSh, P(body), [3, -8]));
  s += form('leg', P(fhind), C.fur, C.furSh, [5, -3]);
  const haunch = 'M34 -104 C48 -120 80 -116 88 -94 C94 -74 80 -58 62 -58 C46 -58 32 -68 30 -82 C29 -92 30 -98 34 -104 Z';
  s += form('haunch', P(haunch), C.fur, C.furSh, [3, -7]);
  const nfront = 'M-24 -84 C-36 -88 -50 -82 -58 -72 C-64 -66 -70 -62 -76 -58 C-84 -52 -94 -48 -100 -46 C-106 -46 -112 -44 -112 -38 C-112 -33 -106 -32 -100 -34 C-92 -36 -84 -38 -76 -42 C-66 -44 -60 -42 -54 -46 C-44 -52 -30 -56 -22 -62 C-14 -68 -14 -80 -24 -84 Z';
  s += form('leg', P(nfront), C.fur, C.furSh, [5, -1]);
  s += stroke(P('M-111 -41 C-108 -40.5 -106 -40 -104 -39.5'), C.furSh, 1.6) + stroke(P('M-111 -35.5 C-108 -35.5 -106 -36 -104 -36.5'), C.furSh, 1.6);
  s += head(mul(lift, chain(T(-58, -124), R(14))), { mood: 'happy', ears: { far: ['fly', -6, -30, 40], near: ['fly', 10, -28, 54] } });
  return s;
}

const BUST = 'M-26 16 C-34 32 -36 50 -30 62 C-10 70 20 70 38 60 C42 44 38 30 30 16 Z';
const BIB = 'M-30 28 C-38 42 -38 56 -31 63 C-22 67 -12 67 -6 65 C-12 54 -14 42 -10 26 Z';
function bust() {
  return form('bust', BUST, C.fur, C.furSh, [3, -8], () => region('bib', BIB, C.cream, C.creamSh, BUST, [3, -8]));
}
function expression(mood) {
  if (mood === 'curious') return bust() + head(chain(T(0, 0), R(-12)), { mood, ears: { far: ['up', -8, -30, 2], near: ['bent', 10, -28, 16] } });
  return bust() + head(I, { mood, ears: { far: ['up', -8, -30, 6], near: ['up', 10, -28, 16] } });
}

// ── sheet ──
const W = 1000, H = 720;
const sub = [];
sub.push(`<g id="pose-greet" transform="translate(190 360)">${poseGreet()}</g>`);
sub.push(`<g id="pose-sit" transform="translate(500 360)">${poseSit()}</g>`);
sub.push(`<g id="pose-play" transform="translate(790 360)">${posePlay()}</g>`);
sub.push(`<g id="expression-friendly" transform="translate(200 600) scale(1.6)">${expression('friendly')}</g>`);
sub.push(`<g id="expression-happy" transform="translate(500 600) scale(1.6)">${expression('happy')}</g>`);
sub.push(`<g id="expression-curious" transform="translate(800 600) scale(1.6)">${expression('curious')}</g>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
<!-- Vos zoekt een vriendje: model sheet for Hare (hare). Light from the upper right. Poses face left, origin at the feet. -->
<defs>
${defs.join('\n')}
</defs>
<g id="background"><rect width="${W}" height="${H}" fill="${C.bg}"/></g>
<g id="subject">
${sub.join('\n')}
</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${OUT} ${(svg.length / 1024).toFixed(1)} KB`);

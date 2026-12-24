// Page 12 of egg-in-the-attic: the attic in the evening. Jimmy sits in the open drawer of the chest of drawers with a sock
// in his mouth; a second sock hangs over the rim. Pom strokes his cheek goodbye and lays a finger on her own lips. Tim is
// ready with the basket. Of Benny there is only one leg left, on its way out through the attic door. Pom blinks, the sock
// on the rim swings a little.
//
// Pose spec. Tim, Pom and the drawer stand at the same distance, at the same scale; only the door with Benny is further back.
// Tim:   the approved `quarter`, body and head 3/4 to the right, both feet on the floor, pointing right. Near arm = his
//        right, page left: it hangs close to the trunk, elbow a little bent, back, forearm straight down. A closed fist
//        carries the basket: the handle runs level, square to the forearm; the back of the paw to us, palm to his leg, the
//        fingers down over the outside of the handle and curled under it, forefinger on the page right, ahead. The thumb is on
//        that side too, but behind the handle and the fingers, out of sight. Far arm = his left: `rest`, hanging, as in
//        `quarter`. Gaze: to Pom and Jimmy.
// Pom:   the approved `hush`, mirrored, with her own arms: body and head from the front, the head tilted to Jimmy, both feet
//        on the floor. Her right arm, page left: upper arm down, elbow low beside the bib, forearm steeply up. The palm to the
//        page right, the back of the paw on the page left, in one line with the forearm; the forefinger up over her lips, the
//        two others curled below it, knuckles to the page right; the thumb behind the paw, on her side, out of sight. Her
//        left arm, page right: up and out to Jimmy, elbow a little bent, below; `cup`, the fingers together, on his cheek,
//        between his eye and his mouth, back view, fingers to the page right and up, thumb below. Gaze: aside, to Jimmy.
// Jimmy: the approved `sock`, facing left, so that he looks at Pom, his head leaning into her paw; his tail curls up inside
//        the drawer, on the page right. Small arms before his chest, two claws each. Behind the front of the drawer: his legs
//        and seat.
// Benny: his body leans ahead to the page left, behind the wall, left of the door. His left leg, near, is still behind him in
//        a long step: green trouser leg with the patch, turn-up, bare foot, heel up, toes on the threshold and to the page left.
import { writeFileSync } from 'node:fs';
import { mapped } from '../../../../series/three-bears/art/generators/bear.mjs';
import { attic, bags, chest, DOOR, DRAWER, drawers } from '../../../../series/three-bears/art/generators/attic.mjs';
import { benny, POSES as BENNY } from '../../../../series/three-bears/art/generators/benny.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { jimmy, POSES as JIMMY, sock } from '../../../../series/three-bears/art/generators/jimmy.mjs';
import { DAY } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom, POSES as POM } from '../../../../series/three-bears/art/generators/pom.mjs';
import { tim, POSES as TIM } from '../../../../series/three-bears/art/generators/tim.mjs';
import { basket } from './basket.mjs';

const OUT = process.argv[2] ?? new URL('../page-12.svg', import.meta.url);
const day = DAY.evening;
const SHADE = '#4a2a1c';
const POM_FUR = '#d8a05c';

// --- where they are ---------------------------------------------------------------------------------------------------

const PAGE = { x: 0, y: 0, s: 1 };
/** The room, closer than on page 6: the wall meets the floor at y 448. */
const ROOM = { x: -14, y: -249, s: 1.3 };
const room = (pts) => pts.map(([x, y]) => [x * ROOM.s + ROOM.x, y * ROOM.s + ROOM.y]);
const SIZE = 1.08;
const AT = {
  tim: { x: 120, y: 791, s: SIZE },
  pom: { x: 290, y: 778, s: SIZE },
  drawers: { x: 475, y: 778, s: SIZE },
  benny: { x: 0, y: 447, s: 1.04 },
};
AT.jimmy = { x: AT.drawers.x, y: AT.drawers.y + DRAWER.seat * SIZE, s: SIZE };
const attrs = ({ x, y, s }) => `transform="translate(${x} ${y}) scale(${s})"`;

/** What a drawing placed at `from` hides of a drawing placed at `to`, for `hiddenBy`. */
const over = (drawn, from, to = PAGE) => ({
  covers: () =>
    drawn.covers().map(({ poly, box }) => {
      const move = ([x, y]) => [(x * from.s + from.x - to.x) / to.s, (y * from.s + from.y - to.y) / to.s];
      return { poly: poly.map(move), box: [...move(box.slice(0, 2)), ...move(box.slice(2))] };
    }),
});

// --- the figures ------------------------------------------------------------------------------------------------------

/** Where the handle of the basket runs through Tim's fist, from his origin. */
const HANDLE = [-61, -63];
const TIM_FUR = { base: '#8a5030', dark: '#3d1f17' };
const T = tim({ ...TIM.quarter, near: { paw: [-61, -77], elbow: [-65.5, -114], hand: 'grip', thumb: -1 }, face: 'glad' }, { day, id: 'tim' });
/**
 * His right fist, over the handle: the back of the paw to us, the fingers down over the outside of the handle and under it,
 * away from us; the forefinger is ahead, on the page right.
 */
function fist() {
  const d = drawing('tim-fist', { day, seed: 4291 });
  const back = [[-76.6, -92], [-77.2, -84], [-78.2, -75], [-78.5, -66], [-77, -58.5], [-72, -56]];
  const front = [[-47.6, -92], [-45.6, -84], [-42.4, -76], [-41.4, -67], [-44, -58.5], [-50, -54.5]];
  const tips = [[-67.2, -60.5], [-65.6, -54.6], [-61.4, -52], [-57, -53.6], [-55.4, -59]];
  const seam = [[-69, -83], [-62, -80.5], [-54.5, -83]];
  d.wash([...front, ...[...tips].reverse(), ...[...back].reverse(), ...seam], TIM_FUR, { shade: 5, miss: 0, edge: 0, bloom: false });
  // a sliver of fur over the hairline that is left where the two washes meet
  d.patch([[-77, -91.5], ...seam, [-48, -91.5], [-54.5, -84], [-62, -81.7], [-69, -84]], TIM_FUR.base, { opacity: 0.45 });
  d.line([...back, tips[0]], 4.4).line(tips, 3.8).line([...front, [-53.6, -55.6], tips[4]], 4.4);
  return d.line([tips[0], [-67.8, -66], [-67, -72]], 3).line([tips[4], [-54.8, -65.5], [-55.4, -72]], 3);
}

/** Her `whispering`, with her eyes aside to Jimmy. She faces left here, so -x is the page right. */
function goodbye(f) {
  f.eyes({ y: -15, r: 15.5, pupil: 8.8, look: [-5.5, -1], shine: true });
  f.brow(-1, [[-35, -42], [-23, -48], [-11, -43]], 3).brow(1, [[11, -44], [24, -49], [35, -43]], 3);
  f.cheeks().nose();
  f.open([[-11, 36], [0, 32], [11, 36], [10, 42], [0, 46], [-10, 42]], undefined, { line: 3.4 });
}
/**
 * Her right paw before her mouth: the palm to the page right, the back of the paw on the page left, in one line with the
 * forearm. The forefinger goes on up over her lips; the other two are curled under it, one below the other, their knuckles
 * to the page right. The thumb is behind them. In page terms from her origin: x is the page right.
 */
function ssh(on) {
  const d = mapped(on, ([x, y]) => [-x, y]);
  const { shoulder, arm, finger, curled, wrist, folds } = SSH;
  const flat = { miss: 0, edge: 0, bloom: false };
  d.seed(6471);
  // her upper arm runs on to the forearm, over the end of the strap
  d.wash(shoulder, SSH_FUR, { ...flat, shade: 0 }).line([[-38, -141.3], [-31, -142.8], [-24, -143.2], [-17, -142]], 4.2);
  d.wash([...arm, ...finger, ...curled, [-15.5, -108], [-22, -109]], SSH_FUR, { ...flat, shade: 3.5 });
  d.patch([[-38.6, -115], [-37.1, -114.2], [-41.6, -106]], day.ink, { sharp: true });
  d.line([[-38.2, -112.5], ...arm, ...finger.slice(0, 5)], 4.2).line(finger.slice(3), 3.4).line([...curled, ...wrist], 4.2);
  for (const f of folds) d.line(f, 2.8);
  // the crease at the elbow of her other arm ends in a point
  d.patch([[40.9, -143], [43.8, -140.4], [37.4, -137.4]], day.ink, { sharp: true });
}
const SSH_FUR = { base: POM_FUR, dark: '#8a5228' };
/** From the elbow side of the forearm up along the back of the paw, the forefinger, the two curled fingers and back. */
const SSH = {
  shoulder: [[-37, -140.5], [-30, -142], [-23, -141.5], [-24, -136], [-31, -122], [-38, -108], [-41.5, -109.5], [-38.5, -118], [-35.4, -130]],
  arm: [[-35.3, -117.5], [-31, -126], [-26, -135], [-21, -142.5]],
  finger: [[-17, -149], [-16, -158], [-15.6, -167], [-14.6, -174.5], [-9.2, -178.8], [-3.7, -174.8], [-2.4, -167], [-2.2, -157], [-2.8, -146]],
  curled: [[-2.6, -146.5], [3.5, -148], [9.5, -144.5], [10, -137.5], [5.5, -133], [9.5, -130], [9.5, -123], [4, -118], [-4, -113.8]],
  wrist: [[-12, -108.5], [-16.3, -102.5], [-19.5, -96.5]],
  folds: [[[-2.6, -148], [-3.6, -142.5], [-6.5, -138]], [[5.5, -133], [-1, -132], [-7, -133.2]]],
};
/** The hand's variation of her figure, so that her clothes and legs are drawn as in `hush` while her arms differ. */
const NEXT = 879680630;
const HUSH = { ...POM.hush, right: { ...POM.hush.right, paw: [17, -128], elbow: [34, -95] }, after: ssh, next: NEXT, left: { paw: [-71.5, -153.7], elbow: [-49, -129.5], lift: [2, -6], hand: 'cup', thumb: -1 } };
const P = pom(HUSH, { face: goodbye, facing: 'left', day, id: 'pom' });

/** He leans his head to her paw. */
const NIBBLE = { ...JIMMY.sock, head: { at: [12, -182], tilt: 19 }, tail: [[-30, -38], [-62, -26], [-88, -40], [-100, -74], [-97, -108], [-108, -138]] };
const J = jimmy(NIBBLE, { facing: 'left', day, id: 'jimmy' });

/**
 * His approved `push`, with the leg behind him stretched for a long step and the trunk far ahead. The body is there, but the
 * door post cuts it at `cut` in his units. `WALL` leaves what is behind the wall out of the file; the clip path, which also
 * runs along the outside of the upper line of the leg, keeps it out of sight.
 */
const { near: hind, far: fore } = BENNY.push.limbs;
const B = benny({ ...BENNY.push, lean: 100, head: { ...BENNY.push.head, at: [60, -150] }, limbs: { near: { ...hind, hip: [-10, -58], ankle: [-65, -39.5], pitch: 44 }, far: fore } }, { facing: 'left', day, id: 'benny' });
const LEG = { cut: 4, clip: [[4, 20], [4, -89.7], [7, -88.8], [13.2, -82.3], [26, -72.1], [42.8, -66.4], [60, -90], [120, -90], [120, 20]] };
AT.benny.x = DOOR.left * ROOM.s + ROOM.x + 0.6 - LEG.cut * AT.benny.s;
const wall = [[-600, -400], [LEG.cut, -400], [LEG.cut, 60], [-600, 60]];
const WALL = { covers: () => [{ poly: wall, box: [-600, -400, LEG.cut, 60] }] };

// --- things -----------------------------------------------------------------------------------------------------------

function oldThings() {
  const d = drawing('old-things', { day, seed: 612 });
  bags(d, (pts) => room(pts.map(([x, y]) => [x - 72, y])));
  d.patch(d.oval(588, 480, 112, 10, 10, 0.05), SHADE, { opacity: 0.3 });
  return chest(d, 596, 479, { scale: 0.82 });
}

function light() {
  const d = drawing('light', { day, seed: 31 });
  d.beam('M520 -10L610 60L610 780Q470 800 300 780Q360 380 520 -10Z', '#ffe58f', 0.34);
  d.beam('M552 -10L610 40L610 700Q520 770 380 764Q420 380 552 -10Z', '#fff6c4', 0.3);
  return d.line([[506, 30], [430, 230], [392, 380]], 2, 0.3, '#b8862a');
}

const theBasket = basket(drawing('basket', { day, seed: 52 }), ...HANDLE, { scale: 0.86, low: 9 });
const theFist = fist();
const back = drawers(drawing('drawers', { day, seed: 71 }), 0, 0, { only: 'back', knobs: [1] });
const front = drawers(drawing('drawer-front', { day, seed: 72 }), 0, 0, { only: 'front' });

/** The shade of Jimmy in the drawer. */
const seat = drawing('drawer-shade', { day, seed: 73 });
seat.patch(seat.oval(-6, -32, 92, 15, 10, 0.05), SHADE, { opacity: 0.45 });

const floor = drawing('floor', { day, seed: 88 });
floor.patch(floor.oval(-4, 0, 150, 11, 12, 0.04), SHADE, { opacity: 0.34 }).hatch(-150, 6, 4, 16, -20, 9, 1.8, 0.5);

/** The shade of Benny's foot, on the threshold. */
const step = drawing('step-shade', { day, seed: 74 });
step.patch(step.oval(176, 449, 26, 4, 8, 0.05), SHADE, { opacity: 0.4 });

/** The sock on the rim, hanging from 0, 0. */
const second = sock(drawing('second-sock', { day, seed: 77 }), 0, 0, { turn: -3, scale: 0.78, flipped: true });
const SOCK = { x: AT.drawers.x + 36 * SIZE, y: AT.drawers.y + (DRAWER.rim + 7) * SIZE, s: SIZE };

/** Pom's eyelids, shown for a moment when she blinks. In the units of her figure. */
function lids() {
  const d = drawing('pom-lids', { day, seed: 40 });
  const H = place(-3, -200, 8, 0.94);
  for (const x of [-22, 22]) d.patch(H(d.oval(x, -15, 20.5, 20.5)), POM_FUR).line(H([[x - 13, -12], [x, -6], [x + 13, -12]]), 4);
  return d;
}

// --- the page ---------------------------------------------------------------------------------------------------------

const paper = drawing('paper', { day }).patch([[0, 0], [600, 0], [600, 800], [0, 800]], day.paper, { sharp: true });
const [things, beam] = [oldThings(), light()];
/** What falls outside the page. */
const outside = {
  covers: () =>
    [[-900, -900, -8, 1700], [608, -900, 1500, 1700], [-900, -900, 1500, -8], [-900, 808, 1500, 1700]].map(([l, t, r, b]) => ({ poly: [[l, t], [r, t], [r, b], [l, b]], box: [l, t, r, b] })),
};
/** The line at the corner of Jimmy's mouth ends a little outside his face, under Pom's wrist: that end is left out. In his units. */
const corner = { covers: () => [{ poly: [[-130, -118], [-83, -118], [-92, -70], [-130, -70]], box: [-130, -118, -83, -70] }] };
/** From back to front, each with its place. */
const STACK = [[back, AT.drawers], [J.figure, AT.jimmy], [front, AT.drawers], [second, SOCK], [T.figure, AT.tim], [theBasket, AT.tim], [theFist, AT.tim], [P.figure, AT.pom]];
const above = (i, to) => [[outside, PAGE], ...STACK.slice(i)].map(([d, from]) => over(d, from, to));
const put = (i, extra = '') => STACK[i][0].svg({ attrs: `${extra}${attrs(STACK[i][1])}`, hiddenBy: [...above(i + 1, STACK[i][1]), ...(STACK[i][0] === J.figure ? [corner] : [])] });

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs><clipPath id="doorway"><path d="M${LEG.clip.map(([x, y]) => [x * AT.benny.s + AT.benny.x, y * AT.benny.s + AT.benny.y].map((v) => v.toFixed(1)).join(' ')).join('L')}Z"/></clipPath></defs>
<style>
.blink { opacity: 0; animation: blink 5.5s linear infinite; }
.dangle { transform-box: fill-box; transform-origin: 75% 0; animation: dangle 3.4s ease-in-out infinite alternate; }
@keyframes blink { 0%, 95%, 100% { opacity: 0; } 96%, 98.5% { opacity: 1; } }
@keyframes dangle { from { transform: rotate(-2.5deg); } to { transform: rotate(3deg); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${paper.svg()}
${attic({ day, door: true, rail: false, things: false, beam: false }).svg({ attrs: attrs(ROOM), hiddenBy: [over(things, PAGE, ROOM), ...above(0, ROOM)] })}
${things.svg({ hiddenBy: above(0, PAGE) })}
${beam.svg()}</g>
<g id="midground">${step.svg()}
${floor.svg({ attrs: attrs(AT.drawers) })}
${T.shadow.svg({ attrs: attrs(AT.tim) })}
${P.shadow.svg({ attrs: attrs(AT.pom) })}
${put(0)}
${seat.svg({ attrs: attrs(AT.drawers) })}</g>
<g id="subject">
<!-- from characters/benny-poses.svg, his leg from the side -->
<g clip-path="url(#doorway)">${B.figure.svg({ attrs: attrs(AT.benny), hiddenBy: [WALL, ...above(0, AT.benny)] })}</g>
<!-- from characters/jimmy-poses.svg#pose-sock -->
${put(1)}
${put(2)}
<g ${attrs(SOCK)}>${second.svg({ attrs: 'class="dangle"', hiddenBy: above(4, SOCK) })}</g>
<!-- from characters/tim.svg#pose-quarter + characters/tim-poses.svg#expression-glad -->
${put(4)}
${put(5)}
${put(6)}
<!-- from characters/pom-poses.svg#pose-hush -->
${put(7)}
${lids().svg({ attrs: `class="blink" ${attrs(AT.pom)}` })}
</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);

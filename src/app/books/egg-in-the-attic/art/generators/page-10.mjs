// Page 10 of egg-in-the-attic: Jimmy stands on the old chest in the light of the skylight and roars as hard as he can. The
// bears hold their ears: Benny both, Pom one, with her other paw on her tummy, and Tim one, while he calls down through the
// attic door that it is only Pom. The strokes around the roar tremble, dust drifts in the light.
//
// Pose spec.
// Jimmy: `roar`, 3/4, facing left, towards the bears; both feet on the lid. His tail curls up a little steeper than on the sheet,
//        so that all of it is on the page. Hands: two claws, no thumb. Eyes screwed up.
// Tim:   `HEAR.tim`, 3/4, facing left, in front of the open door, both feet on the floor. Facing left the near side, his own right, is
//        on the page right. Right hand, near, `cup`, over his near ear: elbow out, forearm up, the palm on the ear, so the back
//        to us, fingers up and in, thumb on the outside (page right). Left hand, far, `cup`, upright beside his mouth, on the side
//        of the door: elbow down, palm to his mouth and to us, thumb on the page right, towards the mouth and behind his muzzle. Gaze: down the stairs.
// Benny: `HEAR.benny`, front, both feet on the floor. Both hands `cup`, one over each ear: elbows out, forearms up, the palms on the ears,
//        so the backs to us, fingers up and in, thumbs on the outside. Eyes screwed up, teeth clenched.
// Pom:   `HEAR.pom`, front, both feet on the floor, head tilted to the page right. Her left hand (page right) `cup`, over her ear as
//        Benny's. Her right hand (page left) `relax`, flat on her tummy, below her pocket: elbow out and down, back to us, fingers to the
//        page right, thumb up. Gaze: up at Jimmy, who startles her.
// What lies over what: a paw lies over its ear and its forearm over the side of the head; the head lies over the upper arm. Pom's
// other forearm lies over her bib and bloomers.
import { writeFileSync } from 'node:fs';
import { attic, chest, DOOR } from '../../../../series/three-bears/art/generators/attic.mjs';
import { benny } from '../../../../series/three-bears/art/generators/benny.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { jimmy, POSES as JIMMY } from '../../../../series/three-bears/art/generators/jimmy.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom } from '../../../../series/three-bears/art/generators/pom.mjs';
import { tim } from '../../../../series/three-bears/art/generators/tim.mjs';

const OUT = process.argv[2] ?? new URL('../page-10.svg', import.meta.url);
const day = DAY.afternoon;
const SHADE = '#4a2a1c';

// --- faces ------------------------------------------------------------------------------------------------------------

/** Benny: that hurts his ears. Eyes screwed up, teeth clenched. Front view. */
function wincing(f) {
  for (const s of [-1, 1]) {
    f.line([[s * 37, -25], [s * 24, -19], [s * 11, -13]], 4.6).line([[s * 11, -13], [s * 23, -9], [s * 36, -5]], 4.6);
    f.line([[s * 38, -38], [s * 25, -36], [s * 11, -28]], 4.6);
  }
  f.cheeks();
  f.nose();
  f.open([[-24, 32], [-9, 30], [9, 30], [24, 31], [25, 42], [9, 47], [-9, 47], [-25, 43]], undefined, { teeth: [[-21, 33], [-9, 32], [9, 32], [21, 33], [22, 41], [9, 44], [-9, 44], [-22, 41]] });
  f.line([[-22, 38.5], [0, 38], [22, 38]], 2.2).line([[-9, 32], [-9, 44]], 2).line([[8, 32], [8, 44]], 2);
}

/** Pom: her `startled`, with her eyes on Jimmy, up and to the page right. */
const frightened = Object.assign(
  (f) => {
    f.eyes({ y: -16, r: 17.5, pupil: 6, look: [2.3, -7.6] });
    f.brow(-1, [[-37, -43], [-27, -52], [-14, -52]], 3.4).brow(1, [[14, -53], [27, -54], [37, -45]], 3.4);
    f.cheeks().nose();
    f.open([[-10, 34], [0, 31], [10, 34], [12, 44], [0, 52], [-12, 44]], [[-7, 47], [0, 44], [7, 47], [0, 51]]);
  },
  { jaw: 4 },
);

// --- poses ------------------------------------------------------------------------------------------------------------

/** Holding their ears: the shoulders come up, the head sinks between them. Arms as long and as thick as on the sheets. */
const EAR = { front: true, hand: 'cup', thumb: -1 };
const HEAR = {
  tim: {
    view: 'quarter', lean: 6,
    near: { ...EAR, paw: [-45, -238], elbow: [-64.5, -197], lift: [4, -14] },
    far: { paw: [86, -177], elbow: [76, -132], lift: [2, -3], hand: 'cup', thumb: 1, palm: true },
    legs: { near: { foot: [-24, 3] }, far: { foot: [30, -3] } },
    head: { at: [6, -212], tilt: -2 }, face: 'calling',
  },
  benny: {
    left: { ...EAR, paw: [-61, -220], elbow: [-83, -179.5], lift: [3, -12] },
    right: { ...EAR, paw: [61, -220], elbow: [83, -179.5], lift: [3, -12] },
    head: { at: [0, -196], tilt: 0, scale: 1.02 }, face: wincing,
  },
  pom: {
    left: { paw: [-7, -80], elbow: [-50, -95], front: true, hand: 'relax', thumb: -1 },
    right: { ...EAR, paw: [58.5, -199], elbow: [64, -164], lift: [4, -16] },
    head: { at: [0, -190], tilt: 18 }, face: frightened,
  },
};

/** `roar`, with the tail a little closer to him. */
const ROAR = { ...JIMMY.roar, tail: [[-24, -64], [-74, -57], [-106, -78], [-120, -113], [-122, -154]] };

const FUR = { tim: '#8a5030', benny: '#b8662e', pom: '#d8a05c' };

/**
 * The tuft of the cheek, once more: the head lies over the upper arm, but the inside of that arm is drawn after it. `T`
 * places points of the head on the figure; `tuft` is its outline from under the forearm to the jaw, `inside` goes back up.
 */
function cheek(d, fur, T, tuft, inside) {
  const keep = d.state();
  d.patch(T([...tuft, ...inside]), mix(fur, day.paper, 0.14)).line(T(tuft), 5);
  d.seed(keep);
}

function bears() {
  const t = tim(HEAR.tim, { facing: 'left', day, id: 'tim' });
  const b = benny(HEAR.benny, { day, id: 'benny', seed: 5203 });
  const p = pom(HEAR.pom, { day, id: 'pom' });
  const left = (T) => (pts) => T(pts).map(([x, y]) => [-x, y]);
  cheek(t.figure, FUR.tim, left(place(12, -212, -2)), [[-57, 14], [-64, 31], [-41, 36], [-30, 50]], [[-32, 40], [-36, 26], [-46, 11]]);
  for (const s of [-1, 1]) {
    const side = (pts) => pts.map(([x, y]) => [x * s, y]);
    cheek(b.figure, FUR.benny, (pts) => place(0, -196, 0, 1.02)(side(pts)), [[62, 13], [72, 26], [52, 30], [42, 46]], [[46, 37], [51, 24], [57, 13]]);
  }
  cheek(p.figure, FUR.pom, place(0, -190, 18, 0.94), [[61, 10], [72, 26], [52, 30], [42, 46]], [[40, 38], [45, 20], [55, 6]]);
  return { t, b, p };
}

// --- where they are ---------------------------------------------------------------------------------------------------

/** The room comes closer than on page 6: its scale, and how far it moves. */
const ROOM = [1.2, -48, -145];
/** The middle of the chest, on the floor, and its scale. */
const CHEST = [438, 664, 1.02];

const at = ([x, y], s) => ({ x, y, s, attrs: `transform="translate(${x} ${y}) scale(${s})"` });
const { t, b, p } = bears();
const AT = { tim: at([199, 506], 0.92), jimmy: at([CHEST[0] + 22, CHEST[1] - 164 * CHEST[2]], 1.02), benny: at([117, 789], 1.03), pom: at([318, 789], 1.03) };
const j = jimmy(ROAR, { facing: 'left', day, id: 'jimmy' });

/** What a drawing placed at `from` hides of a drawing placed at `to`, for `hiddenBy`. */
const PAGE = { x: 0, y: 0, s: 1 };
const over = (drawn, from, to = PAGE) => ({
  covers: () =>
    drawn.covers().map(({ poly, box }) => {
      const move = ([x, y]) => [(x * from.s + from.x - to.x) / to.s, (y * from.s + from.y - to.y) / to.s];
      return { poly: poly.map(move), box: [...move(box.slice(0, 2)), ...move(box.slice(2))] };
    }),
});

// --- the attic --------------------------------------------------------------------------------------------------------

/**
 * What is behind Tim in the doorway: the plain dim wall, as on page 11, over the banister of `attic` and the light on
 * it. He stands in front of the post of it, so that the rail would seem to come out of his body. The first seam ends behind his
 * arm, or it would hang from his elbow. In the units of the room.
 */
function stairwell() {
  const d = drawing('stairwell', { day, seed: 4711 });
  const { left, right, top } = DOOR;
  const [x0, x1, y0, y1] = [left + 2, right - 1, top + 3, 531];
  d.patch([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mix(mix(day.deep, day.ink, 0.45), day.paper, 0.06), { sharp: true });
  d.line([[150, y0], [151, 370], [150, 437]], 2, 0.5);
  for (const x of [179, 212]) d.line([[x, y0], [x + 1, 400], [x, 516]], 2, 0.5);
  return d;
}

function oldChest() {
  const d = drawing('chest', { day, seed: 613 });
  const [x, y, scale] = CHEST;
  d.patch(d.oval(x - 6, y + 2, 138, 13, 12, 0.04), SHADE, { opacity: 0.3 });
  d.hatch(x - 150, y + 6, 3, 18, -22, 10, 1.8, 0.5).hatch(x + 112, y + 6, 3, 18, -22, 10, 1.8, 0.5);
  return chest(d, x, y, { scale, line: 4, opacity: 0.88 });
}

/** The light from the skylight, down to Jimmy. */
function light() {
  const d = drawing('light', { day, seed: 31 });
  d.beam('M530 42L604 164Q612 420 604 706Q440 764 262 706Q350 330 530 42Z', '#ffe58f', 0.34);
  d.beam('M552 80L596 154Q590 420 556 712Q440 746 318 712Q420 360 552 80Z', '#fff6c4', 0.3);
  return d.line([[514, 82], [440, 210], [400, 300]], 2, 0.3, '#b8862a');
}

function dust() {
  const d = drawing('dust', { day, seed: 77 });
  for (const [x, y, r] of [[536, 120, 2.6], [492, 158, 2], [560, 214, 2.2], [452, 176, 2.8], [420, 206, 2.2]]) d.patch(d.oval(x, y, r, r, 6, 0.12), '#fff6c4', { opacity: 0.95 });
  return d;
}

/** The roar: strokes that burst away from his open mouth. */
function roarStrokes() {
  const d = drawing('roar', { day, seed: 318 });
  const burst = (list, w) => list.forEach(([[ax, ay], [bx, by]]) => d.line([[ax, ay], [(ax + bx) / 2 + 1, (ay + by) / 2 - 1], [bx, by]], w));
  burst([[[319, 282], [298, 268]], [[318, 312], [291, 306]], [[319, 344], [292, 347]], [[322, 376], [299, 388]]], 5.6);
  burst([[[349, 246], [334, 225]], [[378, 219], [373, 197]]], 4.8);
  burst([[[529, 258], [552, 243]], [[534, 286], [562, 280]], [[534, 314], [557, 319]]], 4.8);
  return d;
}

/** Under the room, which ends just above the lower edge of the page. */
const paper = drawing('paper', { day }).patch([[0, 700], [600, 700], [600, 800], [0, 800]], day.paper, { sharp: true });
const [box, beam] = [oldChest(), light()];
const [timOver, jimmyOver, bennyOver, pomOver] = [over(t.figure, AT.tim), over(j.figure, AT.jimmy), over(b.figure, AT.benny), over(p.figure, AT.pom)];
const stairs = stairwell();
const inRoom = { s: ROOM[0], x: ROOM[1], y: ROOM[2] };
/** The parts of `list`, on the page, as seen from a drawing placed at `to`. */
const seen = (list, to) => list.map((o) => over(o, PAGE, to));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.drift { animation: drift 9s ease-in-out infinite alternate; }
.tremble { animation: tremble 3.2s linear infinite; }
@keyframes drift { from { transform: translate(0px, 0px); } to { transform: translate(-14px, 20px); } }
@keyframes tremble { 0%, 42%, 100% { transform: translate(0px, 0px); } 5%, 19%, 33% { transform: translate(-1.6px, 0.8px); } 10%, 24%, 38% { transform: translate(0.8px, -1.2px); } 14%, 28% { transform: translate(-0.8px, -0.8px); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${paper.svg()}
${attic({ day, door: true, things: false, beam: false }).svg({
  attrs: `transform="translate(${ROOM[1]} ${ROOM[2]}) scale(${ROOM[0]})"`,
  hiddenBy: seen([box, timOver, jimmyOver, bennyOver, pomOver], inRoom),
})}
${stairs.svg({ attrs: `transform="translate(${ROOM[1]} ${ROOM[2]}) scale(${ROOM[0]})"`, hiddenBy: seen([timOver], inRoom) })}
${beam.svg()}
${dust().svg({ attrs: 'class="drift"' })}</g>
<g id="midground">${t.shadow.svg(AT.tim)}
${box.svg({ hiddenBy: [jimmyOver, pomOver] })}
${j.shadow.svg(AT.jimmy)}
${b.shadow.svg(AT.benny)}
${p.shadow.svg(AT.pom)}</g>
<g id="subject">
<!-- tim: a pose of this page, face from characters/tim-poses.svg#expression-calling -->
${t.figure.svg({ ...AT.tim, hiddenBy: seen([bennyOver, pomOver], AT.tim) })}
<!-- from characters/jimmy-poses.svg#pose-roar -->
${j.figure.svg({ ...AT.jimmy, hiddenBy: seen([pomOver], AT.jimmy) })}
<!-- benny, pom: poses of this page -->
${b.figure.svg(AT.benny)}
${p.figure.svg(AT.pom)}
</g>
<g id="foreground">${roarStrokes().svg({ attrs: 'class="tremble"' })}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);

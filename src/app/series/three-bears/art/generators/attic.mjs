// The attic of uncle Willem's house, as in the approved style sample: brown roof planes on both sides, a cross beam, a
// cream gable above a wall of pale planks, a wooden floor, a skylight in the right roof plane with its beam of light.
// The same room every time; only the light of the day part changes.
//
//   attic({ day })                                 // a drawing() of the whole room, 600 x 800
//   attic({ day, things: false, beam: false })     // without the lamp and the bags, without the beam of light
//
// The wall meets the floor at y 536, the cross beam lies at y 243 to 276. For a closer view, scale the group.
import { drawing } from './ink.mjs';
import { DAY, WHITE } from './palette.mjs';

const WOOD = '#b07a48';
/** Local colours of the old things and the glass. */
const TEAL = DAY.afternoon.teal;
const OCHRE = DAY.afternoon.ochre;

/** The gable and the planks, in the light of the day part. */
const ROOM = (day) => ({
  gable: day.cream ?? day.gold ?? day.peach,
  wall: day.mist ?? day.mauve,
  wallShade: day.deep ?? day.night ?? day.pine,
});

export function attic({ day, id = 'attic', things = true, beam = true }) {
  const d = drawing(id, { day, seed: 11 });
  const c = ROOM(day);
  d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], day.paper, { sharp: true });
  // gable wall: cream at the top, teal planks behind the characters
  const stain = { under: false, shade: 0, edge: 0.05 };
  d.wash([[-20, -20], [300, -30], [620, -20], [620, 560], [300, 570], [-20, 560]], { base: c.gable }, { under: false, shade: 0, edge: 0, opacity: 0.85 });
  d.wash([[96, 58], [190, 36], [270, 74], [252, 150], [150, 176], [92, 132]], { base: '#f3d69c', dark: '#c99a4a' }, { ...stain, opacity: 0.14 });
  d.wash([[322, 118], [430, 140], [470, 214], [392, 240], [300, 206]], { base: '#f3d69c', dark: '#c99a4a' }, { ...stain, opacity: 0.15 });
  const planks = [-10, 74, 160, 250, 344, 432, 520, 612];
  for (let i = 0; i < planks.length - 1; i++) {
    const [a, b] = [planks[i], planks[i + 1]];
    const top = 268 + d.jit(5);
    d.wash([[a + 3, top], [(a + b) / 2, top - 3], [b - 3, top + 2], [b - 1, 410], [b - 4, 548], [(a + b) / 2, 552], [a + 2, 546], [a + 4, 400]], { base: c.wall, dark: c.wallShade }, { under: false, miss: 4, shade: 0, edge: 0.3, opacity: 0.7 + (i % 2) * 0.2 });
    d.line([[b + d.jit(3), 270], [b + d.jit(4), 400], [b + d.jit(3), 540]], 2.4, 0.45);
  }
  d.wash([[40, 250], [200, 244], [420, 246], [566, 238], [572, 264], [420, 272], [200, 270], [34, 276]], { base: WOOD, dark: '#4a2413' }, { under: false, shade: 6, edge: 0.45 });
  d.line([[36, 250], [250, 243], [420, 248], [568, 238]], 4).line([[34, 276], [230, 269], [430, 273], [574, 263]], 5);
  d.line([[110, 260], [190, 257]], 2, 0.6).line([[330, 262], [382, 259], [420, 262]], 2, 0.6);

  d.seed(1869800478);
  d.wash([[-20, 536], [200, 532], [400, 540], [620, 530], [620, 820], [-20, 820]], { base: '#e7bd72', dark: '#7a4a22' }, { under: false, miss: 4, shade: 0, edge: 0.3, bloom: false });
  d.line([[-10, 537], [190, 533], [390, 541], [610, 532]], 3.4, 0.8);
  for (const [a, b] of [[40, -120], [160, 66], [262, 230], [356, 388], [462, 552], [560, 710]]) d.line([[a, 540], [(a + b) / 2 + d.jit(4), 668], [b, 806]], 2.2, 0.45);
  d.hatch(330, 772, 4, 24, -10, 12, 1.6, 0.4).hatch(520, 560, 5, 18, 60, 8, 1.6, 0.4);

  // old things at the back: a lamp and a stack of bags
  d.seed(1187255738);
  if (things) {
    const old = (p, base, dark) => d.part(p, { base, dark }, { opacity: 0.78, miss: 4 }, 3.2);
    d.line([[46, 340], [48, 440], [44, 540]], 4.4, 0.85);
    old([[26, 290], [48, 284], [68, 292], [82, 344], [48, 352], [12, 344]], OCHRE, '#8a5a1c');
    old([[386, 478], [430, 472], [478, 480], [478, 540], [432, 546], [386, 540]], '#c99a5e', '#6a3f20');
    old([[394, 424], [434, 420], [470, 428], [468, 476], [430, 480], [392, 474]], TEAL, '#123f4a');
    old([[404, 384], [436, 378], [462, 386], [460, 422], [432, 425], [402, 420]], OCHRE, '#8a5a1c');
    d.line([[422, 379], [426, 366], [442, 366], [446, 380]], 3.2).line([[406, 481], [405, 541]], 2.6).line([[460, 481], [461, 542]], 2.6).line([[394, 446], [432, 449], [468, 446]], 2.2, 0.7);
  }

  // sloping roof on both sides
  d.seed(431639502);
  const roof = (p) => d.wash(p, { base: WOOD, dark: '#4a2413' }, { under: false, miss: 4, shade: 0, edge: 0.5, opacity: 0.82, bloom: false });
  roof([[-30, -30], [100, -30], [196, -12], [118, 118], [52, 222], [-8, 318], [-30, 300]]);
  roof([[630, -30], [470, -30], [340, -10], [420, 122], [498, 250], [564, 356], [606, 420], [630, 300]]);
  d.line([[198, -6], [128, 108], [62, 214], [-6, 322]], 6).line([[222, -6], [150, 112], [78, 228], [-6, 362]], 2.6, 0.55);
  d.line([[338, -6], [416, 120], [492, 246], [606, 430]], 6).line([[314, -6], [396, 132], [472, 262], [574, 436]], 2.6, 0.55);
  for (const [a, b] of [[[-6, 108], [70, -6]], [[-6, 214], [132, -6]], [[408, -6], [606, 312]], [[486, -6], [606, 184]]]) d.line([a, [(a[0] + b[0]) / 2 + d.jit(3), (a[1] + b[1]) / 2 + d.jit(3)], b], 2.4, 0.5);
  d.hatch(8, 250, 5, 26, -58, 9, 1.8, 0.55).hatch(550, 330, 5, 24, -32, 9, 1.8, 0.55);

  // skylight
  d.seed(114772732);
  d.part([[464, 156], [466, 144], [493, 127], [517, 110], [530, 114], [561, 170], [595, 225], [593, 238], [568, 254], [545, 271], [533, 268], [500, 214]], { base: '#8d5830', dark: '#3a1c0e' }, { miss: 2 }, 4);
  const pane = [[478, 154], [520, 126], [582, 229], [540, 258]];
  d.patch(pane, '#cfe9df', { sharp: true });
  d.wash([[500, 160], [530, 142], [570, 214], [546, 236]], { base: '#8cc0c4', dark: TEAL }, { under: false, shade: 0, edge: 0.2, opacity: 0.75 });
  d.patch([[506, 178], [518, 168], [528, 180], [542, 186], [540, 200], [524, 196], [512, 192]], WHITE, { opacity: 0.9 });
  pane.forEach((p, i) => d.line([p, pane[(i + 1) % 4]], 4.6));
  d.line([[499, 140], [530, 192], [561, 244]], 3.6);

  // beam of light, down to the middle of the floor
  if (beam) {
    d.beam('M480 158L540 256Q500 500 448 712Q340 752 190 708Q330 430 480 158Z', '#ffe58f', 0.34);
    d.beam('M498 192L530 244Q470 500 392 716Q330 728 270 712Q390 450 498 192Z', '#fff6c4', 0.3);
    d.line([[470, 186], [400, 310], [356, 392]], 2, 0.3, '#b8862a').line([[530, 280], [496, 420], [470, 520]], 2, 0.3, '#b8862a');
  }
  return d;
}

// The palette of "Het was een wonder!" (see ../style-guide.md). Generators use these names, never loose hex values.
// Per material: base, shade (the flat cel shadow: hue-shifted towards violet/blue, never just darker),
// light (the marker highlight flicks). One line colour for everything: ink.
export const C = {
  // line and features (never black)
  ink: '#2a1650', // the marker line, pupils, noses
  cream: '#fff8ea', // instead of white: eye whites, glints, labels
  inkSoft: '#3d2470', // app backdrop only (centre of the aubergine gradient)

  // page backgrounds: one candy colour per page (wall / sky), a light tint for big soft shapes, a deep tone for
  // the floor or ground, and the contact-shadow colour on that ground
  p1: '#25d3c4', p1Light: '#7debdf', p1Floor: '#16b4b8', p1Contact: '#0f8a9e', p1Confetti: '#ff8ac0',
  p2: '#ffd84a', p2Light: '#ffeb94', p2Floor: '#f4b73a', p2Contact: '#c98a3e',
  p3: '#ff7eb9', p3Light: '#ffb3d6', p3Floor: '#ec5aa0', p3Contact: '#b93f8c',
  p4: '#b990ff', p4Light: '#d9c2ff', p4Floor: '#9a6ef0', p4Contact: '#7150c4',
  p5: '#ff9a3c', p5Light: '#ffc58a', p5Floor: '#ef7b2f', p5Contact: '#bb5530',
  p6: '#a8e64a', p6Light: '#d2f59a', p6Floor: '#7fcc3a', p6Contact: '#4f9a45',

  // bear A ("de grote"): chocolate brown
  bearA: '#b35a2c', bearAShade: '#874036', bearALight: '#d9844e', bearAEar: '#7a3516', bearACheek: '#e0685e',
  // bear B ("de kleine"): honey
  bearB: '#f2b36b', bearBShade: '#d98668', bearBLight: '#ffd79a', bearBEar: '#d98a3c', bearBCheek: '#ff8f86',
  // muzzle, belly and paw pads of both bears: light, so jam and chocolate show on them (page 4)
  muzzle: '#ffe9c7', muzzleShade: '#efbfa5',
  mouth: '#8c1d4f', tongue: '#ff6f91',

  // shark A: periwinkle; shark B: lilac (fins, flippers and tails one step deeper than the body)
  sharkA: '#8c9ae0', sharkAShade: '#6670c6', sharkALight: '#b9c3ff', sharkAFin: '#7380d4', sharkAFinShade: '#5a62b8',
  sharkB: '#c58be8', sharkBShade: '#9a66d0', sharkBLight: '#e3c4ff', sharkBFin: '#b274e0', sharkBFinShade: '#8a58c0',
  // belly and lower jaw of both sharks
  sharkBelly: '#fff0dc', sharkBellyShade: '#efc9d0',
  // the trousers the sharks sew (page 3) and wear (page 6) are lemon; the thread is jam red

  // sandwiches
  bread: '#fff2a8', breadShade: '#f3cf7c', crust: '#f7a02b', crustShade: '#d0702f',
  jam: '#e8183c', jamLight: '#ff6b7f', jamShade: '#b0124a',
  choc: '#6b3320', chocLight: '#a65d3e', chocShade: '#4a2230',
  steel: '#b8c4f0', steelLight: '#e8ecff', steelShade: '#8592d6',
  handle: '#ffb300', handleShade: '#e07a2a',

  // page 2: the cows (cream coat, black or brown patches, pink muzzle and ears, dark hooves), the hedge and its
  // clippings; the shears use steel and the table pink as handles (amber would melt into the lemon page)
  p2Confetti: '#ff8ac0', p2Confetti2: '#25d3c4',
  cowCoat: '#fff6e6', cowCoatShade: '#d9c4e8',
  cowBlack: '#4a3680', cowBlackShade: '#33266a', cowBlackLight: '#7b68b8',
  cowBrown: '#b35a2c', cowBrownShade: '#874036', cowBrownLight: '#d9844e', // the same brown as bear A
  cowPink: '#ffa3b8', cowPinkShade: '#ee7a9e',
  cowHoof: '#5b4590', cowHoofShade: '#3f2f70',
  hedge: '#2fbf71', hedgeShade: '#1a9a78', hedgeLight: '#7be3a0', hedgeDeep: '#14806a', hedgeTop: '#5ddb8e',
  // the leaves raining down from the cuts: candy lime and pale lime-yellow, light enough to show on the hedge
  leafLime: '#b4ec4c', leafPale: '#e6f98c',

  // furniture (page 1)
  pink: '#ff4f9a', pinkShade: '#d4318a', pinkLight: '#ff8ac0', // table
  lemon: '#ffd84a', lemonShade: '#eea23c', lemonLight: '#fff0a0', // jar lid
  lilac: '#b990ff', lilacShade: '#8a62e0', lilacLight: '#dac4ff', // stools

  // furniture (page 3, on bubblegum: no pink; no lilac either, the lilac shark sits there)
  aqua: '#25d3c4', aquaShade: '#16b4b8', aquaLight: '#7debdf', // the sewing table
  tangerine: '#ff9a3c', tangerineShade: '#ef7b2f', tangerineLight: '#ffc58a', // the stools

  // page 4 (lilac): the badgers (slate-grey coat with a lighter belly, cream face with two dark plum stripes; the
  // coat is darker than the page so they read in the grey render), soap foam and bubbles; the tub is aqua, the
  // sponge lemon and the brush tangerine
  p4Confetti: '#ff8ac0', p4Confetti2: '#ffd84a',
  badger: '#7b7fa0', badgerShade: '#5c6088', badgerLight: '#a3a7c6',
  badgerBelly: '#b4b8d6', badgerBellyShade: '#9599bf',
  badgerFace: '#fff3df', badgerFaceShade: '#e6d2e6',
  badgerStripe: '#51428a', badgerStripeShade: '#3d2f78',
  foam: '#fff8ea', foamShade: '#e2d2f6',

  // page 5 (tangerine): wolf A steel blue, wolf B pale silver-lilac, both with a cream mask, bib and tail tip; the
  // felt uses the hedge greens, the kerb and the putter grips pink, the flag jam red, the little windmill lemon
  p5Confetti: '#7debdf', p5Confetti2: '#fff0a0',
  wolfA: '#5a80b4', wolfAShade: '#47599c', wolfALight: '#8fb4e0', wolfAMark: '#456296',
  wolfB: '#d3cdf0', wolfBShade: '#a99ddb', wolfBLight: '#f4f0ff', wolfBMark: '#b3a8de',
  wolfMask: '#fff3df', wolfMaskShade: '#e6d2e6', wolfEar: '#ffa3b8',

  // page 6 (lime): snake A tangerine with cream-yellow bands, snake B hot pink with lemon bands, both with a pale
  // belly; the hill behind; the nets: a handle and hoop, and a darker netting that stays readable on shark and cloth
  p6Hill: '#93d942', p6Confetti: '#ff8ac0', p6Confetti2: '#fff0a0',
  snakeA: '#ff8f2e', snakeAShade: '#e0604a', snakeABand: '#fff0a0', snakeABandShade: '#f3c06a',
  snakeB: '#ff4f9a', snakeBShade: '#cf2f8e', snakeBBand: '#ffd84a', snakeBBandShade: '#ee9a4c',
  snakeBelly: '#fff0dc', snakeBellyShade: '#efc9d0',
  netA: '#25d3c4', netAShade: '#0f8a9e', netB: '#6f8cff', netBShade: '#3446b8',

  // the two pairs of trousers the sharks sew (page 3) and then wear (page 6), one pair per shark: the periwinkle
  // shark's are tomato red with cream dots (sewn with sunny yellow thread), the lilac shark's are sunny yellow with
  // cobalt stripes (sewn with jam red thread). Both stand out on bubblegum (p3) and lime (p6), on aqua and on the sharks.
  pantsA: '#ff4a36', pantsAShade: '#d92d52', pantsALight: '#ff8466', pantsADot: '#fff8ea',
  pantsB: '#ffd23c', pantsBShade: '#f0a23a', pantsBLight: '#fff0a0', pantsBStripe: '#2f64ee',
};

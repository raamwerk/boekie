// The palette of "In de tuin van opa" (see ../style-guide.md). Generators use these names, never loose hex values.
// Per material: base, shade (hue-shifted, cooler), light (warmer, paler), line (the crayon outline).
export const C = {
  paper: '#fff8ea',
  // sky and sun
  sky: '#d4ebf7', skyStroke: '#a8d3ef', skyHigh: '#9ccbec', skyLow: '#eef6ee',
  sun: '#ffd45c', sunLight: '#fff1b0', sunShade: '#f7a93c',
  cloud: '#c3c8d6', cloudShade: '#8d90ab', cloudLight: '#e6e9f0', cloudLine: '#6f7192',
  rain: '#3d7ab8',
  // distance (blue-green, no outlines)
  far: '#bfdfae', farShade: '#98c4b2',
  // grass, plants
  grass: '#8ecb5c', grassShade: '#3f9670', grassLight: '#c8ea8c', grassLine: '#3a7a5e',
  leaf: '#5daa48', leafShade: '#2e7566', leafLight: '#a9d86a', leafLine: '#2a5f52',
  // soil
  soil: '#a8683e', soilShade: '#684159', soilLight: '#cf9a62', soilLine: '#53344a', sand: '#efd8aa', sandShade: '#c9a68c',
  // wood (fence, gate, bench)
  wood: '#e8bf86', woodShade: '#b48070', woodLight: '#f8e2b4', woodLine: '#8c5e52',
  // sunflower (the focal colour of the book)
  petal: '#ffc21f', petalShade: '#ee8526', petalLight: '#ffe77e', petalLine: '#cf5f22',
  disk: '#7d4b27', diskShade: '#4b2d33', diskLight: '#b07a3c', seed: '#3d2730', seedLight: '#efe2c4',
  // people
  skin: '#f8c9a2', skinShade: '#df8f86', skinLight: '#ffe4c8', skinLine: '#b65f5c', cheek: '#f2827c',
  hair: '#6e4428', hairShade: '#45293a', hairLight: '#a26e3f', hairLine: '#38222f',
  shirt: '#4ea2dc', shirtShade: '#3266a6', shirtLine: '#2a4f88', stripe: '#fff3dc',
  denim: '#3f6fa8', denimShade: '#2b4479', denimLight: '#78a3d4', denimLine: '#223459',
  boot: '#d9465a', bootShade: '#9b2f5a', bootLight: '#f2848a', bootLine: '#74243f',
  // grandpa (sheet to come; skin is shared with the child)
  nose: '#e9897a',
  white: '#f6f1e7', whiteShade: '#bdb8d2', whiteLine: '#8f89a8', // hair, eyebrows, moustache
  straw: '#f2d27e', strawShade: '#c99456', strawLight: '#fbecb6', strawLine: '#9b6a3e', // hat (band: red)
  grandpaShirt: '#e8663d', grandpaShirtShade: '#a9404f', grandpaShirtLight: '#f59a6a', grandpaShirtLine: '#80303f',
  brown: '#7a4a2e', brownShade: '#4a2c36', brownLine: '#3a2129', // grandpa's boots
  frame: '#4b3a4f', // glasses
  // the little bird (page 8)
  bird: '#3d7ab8', birdShade: '#2a4f88', birdLine: '#223459', beak: '#4b3a4f',
  // weather keys
  skyRain: '#d8dfe7', skyWarm: '#fbeed2',
  // features (never black)
  eye: '#3a2e3f', glint: '#fff8ea', brow: '#5a3a36', mouth: '#a8364d', tongue: '#ef8a8a',
  // accents and shadow
  red: '#d1495b', blue: '#3d7ab8',
  contact: '#5b4c86',
};

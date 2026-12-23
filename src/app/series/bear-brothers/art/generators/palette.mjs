// Colours of the bear-brothers series: three day parts and the lamplit kitchen.
// Generators use these names, never loose hex values, except a character's local colours. See ../style-guide.md.

/** Eyes, teeth and glints. */
export const WHITE = '#fffdf4';

/**
 * A day part. Every colour moves towards `light` by `tint`, and its shadow colour towards `shadow` by three times
 * that, so characters keep their own colours. `paper` lies under each wash and shines through where the light
 * falls; `ink` draws. The other names are the washes of the setting.
 */
export const DAY = {
  morning: {
    ink: '#4a3350', paper: '#fdf0e4', light: '#ffe3d1', shadow: '#6a5a92', tint: 0.1,
    peach: '#ffe3d1', mist: '#bfe6d3', mint: '#74c3a2', pine: '#3a8f83', leaf: '#a9d67c', red: '#e8505b',
  },
  /** The light of the chosen sketch: local colours as they are. */
  afternoon: {
    ink: '#26323f', paper: '#f8ecd0', light: '#fbeccb', shadow: '#1f5f68', tint: 0,
    cream: '#fbeccb', mist: '#a9cfc4', teal: '#4f9a94', deep: '#1f5f68', ochre: '#e3b04b', red: '#d9402f',
  },
  evening: {
    ink: '#1d1c3c', paper: '#fde3bd', light: '#f9b36a', shadow: '#2b3364', tint: 0.12,
    gold: '#f9b36a', mauve: '#8f6f9f', dusk: '#54568c', night: '#2b3364', haze: '#6b6a9c', red: '#ef4a3a',
  },
  /** Page 16: evening outside, but the lamp lights the room. */
  lamplight: {
    ink: '#1d1c3c', paper: '#fff0cf', light: '#ffd58a', shadow: '#7a4560', tint: 0.1,
    gold: '#f9b36a', cream: '#ffe9c2', mauve: '#8f6f9f', dusk: '#54568c', night: '#2b3364', red: '#ef4a3a',
  },
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** `a` moved towards `b` by `t` (0 to 1). */
export const mix = (a, b, t) =>
  '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');

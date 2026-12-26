/**
 * The characters on the memory cards. Every game draws its pairs from this list.
 *
 * The pictures come straight from the books' approved model sheets, or from a
 * page for characters that have no sheet of their own:
 * `pnpm art bake` (scripts/bake-cards.ts) cuts `element` out of `sheet` and
 * saves it as `memory/<id>-<width>.webp`. To add a character from a new book,
 * add an entry here; no new drawing is needed. The bake script imports this
 * file in Node, so keep it free of runtime imports.
 */
export interface MemoryCharacter extends SheetPicture {
  /** Name as shown to players. */
  readonly name: string;
  /** Background of the card. */
  readonly color: string;
  /** Leaves the character out of the game, while its entry stays here for later. */
  readonly disabled?: true;
}

/** A picture that `pnpm art bake` cuts out of a model sheet or page. */
export interface SheetPicture {
  /** URL-safe English identifier, also the file name. */
  readonly id: string;
  /** Model sheet or page, relative to `src/app/` and without extension. */
  readonly sheet: string;
  /** Id of the group on the sheet that holds the picture. */
  readonly element: string;
  /** CSS selector of parts to leave out, such as a glow that has no edge to trim at. */
  readonly without?: string;
  /** Pixel widths to bake at, smallest first, when not those of a card. */
  readonly widths?: readonly number[];
  /** Thickness of a white edge around the figure, as a share of the picture. */
  readonly outline?: number;
}

/** Pixel widths every card picture is baked at. */
export const CARD_WIDTHS = [240, 480] as const;

const fox = 'books/fox-friend/art/characters';
const moon = 'books/sleepy-moon/art/characters';
const garden = 'books/grandpa-garden/art/characters';
const wonder = 'books/it-was-a-wonder/art/characters';
const wonderPages = 'books/it-was-a-wonder/art';
const bears = 'series/three-bears/art/characters';

const allCharacters: readonly MemoryCharacter[] = [
  { id: 'fox', name: 'Vos', color: '#cfe3c8', sheet: `${fox}/fox`, element: 'pose-stand' },
  {
    id: 'hare',
    name: 'Haas',
    color: '#f7d9a8',
    sheet: `${fox}/hare`,
    element: 'pose-greet',
    disabled: true,
  },
  {
    id: 'hedgehog',
    name: 'Egel',
    color: '#d5e8f0',
    sheet: `${fox}/hedgehog`,
    element: 'pose-walk',
  },
  { id: 'bird', name: 'Vogel', color: '#fbe3dc', sheet: `${fox}/bird`, element: 'pose-perch' },
  {
    id: 'moon',
    name: 'Maan',
    color: '#33407a',
    sheet: `${moon}/moon`,
    element: 'expression-awake',
  },
  { id: 'owl', name: 'Uil', color: '#b9c3ea', sheet: `${moon}/owl`, element: 'pose-perch' },
  { id: 'cloud', name: 'Wolkje', color: '#5b6fb5', sheet: `${moon}/cloud`, element: 'pose-float' },
  {
    id: 'star',
    name: 'Ster',
    color: '#4a3f78',
    sheet: `${moon}/stars`,
    element: 'expression-smile',
    without: '[fill*="halo"]',
  },
  {
    id: 'grandpa',
    name: 'Opa',
    color: '#dcefc2',
    sheet: `${garden}/grandpa`,
    element: 'expression-smile',
  },
  {
    id: 'child',
    name: 'Kind',
    color: '#ffe1a6',
    sheet: `${garden}/child`,
    element: 'expression-happy',
    disabled: true,
  },
  {
    id: 'sunflower',
    name: 'Zonnebloem',
    color: '#bfe3f5',
    sheet: `${garden}/sunflower`,
    element: 'pose-bloom-head',
  },
  {
    id: 'bear',
    name: 'Beer',
    color: '#8fe3da',
    sheet: `${wonder}/bears`,
    element: 'expression-brown-happy',
  },
  {
    id: 'shark',
    name: 'Haai',
    color: '#ffc4dc',
    sheet: `${wonder}/sharks`,
    element: 'pose-peri-turn',
    // The shadow on the ground.
    without: '[fill="#b93f8c"]',
  },
  {
    id: 'cow',
    name: 'Koe',
    color: '#ffe48f',
    sheet: `${wonderPages}/page-02`,
    element: 'cow-a',
    without: '[id$="-contact"]',
  },
  {
    id: 'badger',
    name: 'Das',
    color: '#dccbff',
    sheet: `${wonderPages}/page-04`,
    element: 'badger-a',
    without: '[id$="-contact"]',
  },
  {
    id: 'wolf',
    name: 'Wolf',
    color: '#ffc48c',
    sheet: `${wonderPages}/page-05`,
    element: 'wolf-a',
    without: '[id$="-contact"]',
  },
  // Only the head: on the page the tail disappears behind the fishing net.
  {
    id: 'snake',
    name: 'Slang',
    color: '#cdf08f',
    sheet: `${wonderPages}/page-06`,
    element: 'snake-orange',
    without: '#snake-orange > :not(.sway), path:has(~ #snake-orange-head)',
  },
  { id: 'tim', name: 'Tim', color: '#f9d3c0', sheet: `${bears}/tim-count`, element: 'pose-count' },
  {
    id: 'benny',
    name: 'Benny',
    color: '#c9e6d3',
    sheet: `${bears}/benny-poses`,
    element: 'pose-cheer',
  },
  { id: 'pom', name: 'Pom', color: '#e3d6f5', sheet: `${bears}/pom-poses`, element: 'pose-eat' },
  {
    id: 'willem',
    name: 'Oom Willem',
    color: '#f3e3b3',
    sheet: `${bears}/willem-pancake`,
    element: 'pose-pancake',
  },
  {
    id: 'jimmy',
    name: 'Jimmy',
    color: '#ffe08a',
    sheet: `${bears}/jimmy`,
    element: 'pose-quarter',
  },
  {
    id: 'superbear',
    name: 'Superbeer',
    color: '#cfe0ff',
    sheet: `${bears}/superbear-poses`,
    element: 'pose-proud',
  },
];

/** The characters that take part in the game. */
export const memoryCharacters = allCharacters.filter(({ disabled }) => !disabled);

/** Uncle Willem with his thumb up, for whoever finds all pairs. */
export const cheerPicture = {
  id: 'willem-thumb',
  sheet: `${bears}/willem-thumb`,
  element: 'pose-thumb',
  widths: [480, 960],
  outline: 0.028,
} as const satisfies SheetPicture;

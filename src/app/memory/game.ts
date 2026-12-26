import { MemoryCharacter } from './characters';

/** Numbers of pairs a player can choose from: 8, 12 or 20 cards on the table. */
export const LEVELS = [4, 6, 10] as const;
export type Level = (typeof LEVELS)[number];

/** A game in progress. Cards are addressed by their place on the table. */
export interface Game {
  /** The character on each card; every character appears twice. */
  readonly cards: readonly MemoryCharacter[];
  /** Cards turned over in this turn: none, one or two. */
  readonly open: readonly number[];
  /** Ids of the characters whose pair has been found. */
  readonly found: ReadonlySet<string>;
}

/** Lays out a new game with `pairs` random characters. */
export function deal(
  characters: readonly MemoryCharacter[],
  pairs: number,
  random: () => number = Math.random,
): Game {
  const chosen = shuffle(characters, random).slice(0, pairs);
  return { cards: shuffle([...chosen, ...chosen], random), open: [], found: new Set() };
}

/**
 * Turns over the card at `place`. With two cards already open this starts a new
 * turn, so an impatient player never has to wait for a wrong pair to close.
 */
export function flip(game: Game, place: number): Game {
  const card = game.cards[place];
  if (!card || isFaceUp(game, place)) return game;
  if (game.open.length !== 1) return { ...game, open: [place] };
  const [first] = game.open;
  const match = game.cards[first].id === card.id;
  return {
    ...game,
    open: [first, place],
    found: match ? new Set([...game.found, card.id]) : game.found,
  };
}

/** Turns a wrong pair face down again. */
export function closeWrongPair(game: Game): Game {
  return hasWrongPair(game) ? { ...game, open: [] } : game;
}

export function hasWrongPair({ cards, open, found }: Game): boolean {
  return open.length === 2 && !found.has(cards[open[1]].id);
}

export function isFound({ cards, found }: Game, place: number): boolean {
  return found.has(cards[place].id);
}

export function isFaceUp(game: Game, place: number): boolean {
  return game.open.includes(place) || isFound(game, place);
}

export function isFinished({ cards, found }: Game): boolean {
  return found.size * 2 === cards.length;
}

/** Fisher–Yates, on a copy. */
function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

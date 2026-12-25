import { CARD_WIDTHS, memoryCharacters } from './characters';
import { closeWrongPair, deal, flip, Game, isFaceUp, isFinished, LEVELS } from './game';

const [fox, hare] = memoryCharacters;
const game: Game = { cards: [fox, hare, fox, hare], open: [], found: new Set() };

describe('memory characters', () => {
  it('has unique ids and enough characters for the largest game', () => {
    const ids = memoryCharacters.map((character) => character.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(Math.max(...LEVELS));
    expect(CARD_WIDTHS.length).toBeGreaterThan(0);
  });
});

describe('memory game', () => {
  it('deals every chosen character exactly twice', () => {
    for (const pairs of LEVELS) {
      const { cards } = deal(memoryCharacters, pairs);
      expect(cards.length).toBe(pairs * 2);
      const ids = cards.map((card) => card.id);
      expect(new Set(ids).size).toBe(pairs);
      for (const id of ids) expect(ids.filter((other) => other === id).length).toBe(2);
    }
  });

  it('keeps a pair face up', () => {
    const next = flip(flip(flip(game, 0), 2), 1);
    expect([0, 1, 2, 3].map((place) => isFaceUp(next, place))).toEqual([true, true, true, false]);
  });

  it('closes a wrong pair, but not a right one', () => {
    expect(closeWrongPair(flip(flip(game, 0), 1)).open).toEqual([]);
    const right = flip(flip(game, 0), 2);
    expect(closeWrongPair(right)).toBe(right);
  });

  it('starts a new turn when a third card is turned over', () => {
    expect(flip(flip(flip(game, 0), 1), 2).open).toEqual([2]);
  });

  it('ignores cards that are already face up', () => {
    const once = flip(game, 0);
    expect(flip(once, 0)).toBe(once);
  });

  it('is finished when all pairs are found', () => {
    const almost = flip(flip(flip(game, 0), 2), 1);
    expect(isFinished(almost)).toBe(false);
    expect(isFinished(flip(almost, 3))).toBe(true);
  });
});

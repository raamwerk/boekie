import { Location, baseFace, buildLeaves, locationOf, turnedFor, visibleFaces } from './leaves';

describe('buildLeaves', () => {
  it('pairs pages two per leaf in spread mode, between a cover and a closing leaf', () => {
    expect(buildLeaves(4, 'spread')).toEqual([
      { front: { kind: 'cover' }, back: { kind: 'endpaper' } },
      { front: { kind: 'page', index: 0 }, back: { kind: 'page', index: 1 } },
      { front: { kind: 'page', index: 2 }, back: { kind: 'page', index: 3 } },
      { front: { kind: 'endpaper' }, back: { kind: 'back-cover' } },
    ]);
  });

  it('backs an odd last page with an endpaper in spread mode', () => {
    const leaves = buildLeaves(3, 'spread');
    expect(leaves[2]).toEqual({ front: { kind: 'page', index: 2 }, back: { kind: 'endpaper' } });
    expect(leaves).toHaveLength(4);
  });

  it('gives every page its own leaf in single mode, with the back cover underneath', () => {
    const leaves = buildLeaves(3, 'single');
    expect(leaves.map((leaf) => leaf.front)).toEqual([
      { kind: 'cover' },
      { kind: 'page', index: 0 },
      { kind: 'page', index: 1 },
      { kind: 'page', index: 2 },
    ]);
    expect(leaves.every((leaf) => leaf.back.kind === 'blank')).toBe(true);
    expect(baseFace('single')).toEqual({ kind: 'back-cover' });
    expect(baseFace('spread')).toBeNull();
  });
});

describe('locations', () => {
  const pageCounts = [1, 2, 7, 8];

  it('round-trips every turn position through a location, in both modes', () => {
    for (const pageCount of pageCounts) {
      for (const mode of ['spread', 'single'] as const) {
        const leafCount = buildLeaves(pageCount, mode).length;
        for (let turned = 0; turned <= leafCount; turned++) {
          // The endpaper-only spread after an odd last page has no page of its own.
          const endpaperSpread =
            mode === 'spread' && pageCount % 2 === 1 && turned === leafCount - 1;
          if (endpaperSpread) continue;
          expect(turnedFor(locationOf(turned, mode, pageCount), mode, pageCount)).toBe(turned);
        }
      }
    }
  });

  it('keeps the page in view when switching between single and spread', () => {
    for (const pageCount of pageCounts) {
      for (let index = 0; index < pageCount; index++) {
        const location: Location = { kind: 'page', index };
        const turned = turnedFor(location, 'spread', pageCount);
        const leaves = buildLeaves(pageCount, 'spread');
        const visible = visibleFaces(leaves, turned, 'spread');
        expect(visible).toContainEqual({ kind: 'page', index });
      }
    }
  });

  it('maps the covers to the closed book', () => {
    expect(turnedFor({ kind: 'cover' }, 'spread', 8)).toBe(0);
    expect(turnedFor({ kind: 'back-cover' }, 'spread', 8)).toBe(6);
    expect(turnedFor({ kind: 'back-cover' }, 'single', 8)).toBe(9);
    expect(locationOf(0, 'single', 8)).toEqual({ kind: 'cover' });
  });

  it('shows the left page of a spread first when moving to single mode', () => {
    // After turning two leaves in spread mode, pages 1 and 2 are open.
    expect(locationOf(2, 'spread', 8)).toEqual({ kind: 'page', index: 1 });
  });
});

describe('books with text and art side by side', () => {
  const layout = { firstPage: 'left', preferredOrientation: 'landscape' } as const;

  it('shows the pages in pairs, from the inside of the cover to that of the back cover', () => {
    const leaves = buildLeaves(4, 'spread', layout);
    expect(leaves).toEqual([
      { front: { kind: 'cover' }, back: { kind: 'page', index: 0 } },
      { front: { kind: 'page', index: 1 }, back: { kind: 'page', index: 2 } },
      { front: { kind: 'page', index: 3 }, back: { kind: 'back-cover' } },
    ]);
  });

  it('closes an odd page count with an endpaper', () => {
    expect(buildLeaves(3, 'spread', layout).at(-1)).toEqual({
      front: { kind: 'endpaper' },
      back: { kind: 'back-cover' },
    });
  });

  it('advises turning the device after the cover, in single mode only', () => {
    expect(buildLeaves(2, 'single', layout).map((leaf) => leaf.front.kind)).toEqual([
      'cover',
      'orientation-hint',
      'page',
      'page',
    ]);
  });

  it('opens the first pair when the device is turned on the hint', () => {
    const location = locationOf(1, 'single', 4, layout);
    expect(turnedFor(location, 'spread', 4, layout)).toBe(1);
  });

  it('keeps the pair in view when switching, and skips the hint on the way back', () => {
    for (let index = 0; index < 4; index++) {
      const turned = turnedFor({ kind: 'page', index }, 'spread', 4, layout);
      expect(turned).toBe(Math.floor(index / 2) + 1);
      const first = index - (index % 2);
      expect(locationOf(turned, 'spread', 4, layout)).toEqual({ kind: 'page', index: first });
      expect(turnedFor({ kind: 'page', index: first }, 'single', 4, layout)).toBe(first + 2);
    }
  });
});

describe('visibleFaces', () => {
  it('shows the endpaper and first page right after opening a spread', () => {
    const leaves = buildLeaves(8, 'spread');
    expect(visibleFaces(leaves, 1, 'spread')).toEqual([
      { kind: 'endpaper' },
      { kind: 'page', index: 0 },
    ]);
  });

  it('shows only the back cover when a single-mode book is finished', () => {
    const leaves = buildLeaves(2, 'single');
    expect(visibleFaces(leaves, leaves.length, 'single')).toEqual([{ kind: 'back-cover' }]);
  });
});

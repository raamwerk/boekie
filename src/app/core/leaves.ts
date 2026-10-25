/**
 * Pure layout logic for the reader: how pages map onto physical leaves that can
 * be turned, and how a reading position survives switching between layouts.
 *
 * A leaf has a front and a back face and turns around the spine. `turned` is the
 * number of leaves currently lying on the left-hand side, so it ranges from 0
 * (closed, cover up) to `leaves.length` (closed, back cover up).
 */

/** `spread` shows two pages side by side; `single` shows one page at a time. */
export type LayoutMode = 'spread' | 'single';

export type Face =
  | { readonly kind: 'cover' }
  | { readonly kind: 'page'; readonly index: number }
  | { readonly kind: 'endpaper' }
  | { readonly kind: 'back-cover' }
  /** Reverse side of a page in single mode. */
  | { readonly kind: 'blank' };

export interface Leaf {
  readonly front: Face;
  readonly back: Face;
}

/** A reading position that is independent of the layout mode. */
export type Location =
  | { readonly kind: 'cover' }
  | { readonly kind: 'page'; readonly index: number }
  | { readonly kind: 'back-cover' };

const cover: Face = { kind: 'cover' };
const endpaper: Face = { kind: 'endpaper' };
const backCover: Face = { kind: 'back-cover' };
const blank: Face = { kind: 'blank' };
const page = (index: number): Face => ({ kind: 'page', index });

/**
 * Spread: the cover leaf, then content pages two per leaf, then a closing leaf
 * whose back is the back cover. In single mode every page is its own leaf and
 * the back cover lies underneath all leaves (see {@link baseFace}).
 */
export function buildLeaves(pageCount: number, mode: LayoutMode): Leaf[] {
  if (mode === 'single') {
    return [
      { front: cover, back: blank },
      ...Array.from({ length: pageCount }, (_, i) => ({ front: page(i), back: blank })),
    ];
  }
  const leaves: Leaf[] = [{ front: cover, back: endpaper }];
  for (let i = 0; i < pageCount; i += 2) {
    leaves.push({ front: page(i), back: i + 1 < pageCount ? page(i + 1) : endpaper });
  }
  leaves.push({ front: endpaper, back: backCover });
  return leaves;
}

/** What is visible underneath the last leaf, if anything. */
export function baseFace(mode: LayoutMode): Face | null {
  return mode === 'single' ? backCover : null;
}

export function locationOf(turned: number, mode: LayoutMode, pageCount: number): Location {
  const leafCount = buildLeaves(pageCount, mode).length;
  if (turned <= 0) return { kind: 'cover' };
  if (turned >= leafCount) return { kind: 'back-cover' };
  // Single: leaf n (n >= 1) holds page n - 1. Spread: after turning t leaves the
  // left page is 2t - 3 and the right page 2t - 2; we keep the left one so a
  // reader who switches to single mode continues where their eyes started. With
  // an odd page count the spread after the last page shows only endpapers; it
  // maps to the last page.
  const index = mode === 'single' ? turned - 1 : Math.max(2 * turned - 3, 0);
  return { kind: 'page', index: Math.min(index, pageCount - 1) };
}

export function turnedFor(location: Location, mode: LayoutMode, pageCount: number): number {
  const leafCount = buildLeaves(pageCount, mode).length;
  switch (location.kind) {
    case 'cover':
      return 0;
    case 'back-cover':
      return leafCount;
    case 'page': {
      const index = Math.min(Math.max(location.index, 0), pageCount - 1);
      return mode === 'single' ? index + 1 : Math.floor((index + 1) / 2) + 1;
    }
  }
}

/** Faces that are face-up after turning `turned` leaves. */
export function visibleFaces(leaves: readonly Leaf[], turned: number, mode: LayoutMode): Face[] {
  const faces: Face[] = [];
  if (mode === 'spread' && turned > 0) faces.push(leaves[turned - 1].back);
  if (turned < leaves.length) faces.push(leaves[turned].front);
  else if (mode === 'single') faces.push(backCover);
  return faces;
}

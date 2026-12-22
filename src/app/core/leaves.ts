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

/** How a book wants its pages laid out. */
export interface PageLayout {
  /**
   * Side of the spread the first page is on. `right` (the default) faces the
   * inside of the cover; `left` is on the inside of the cover, for books whose
   * pages belong together in pairs.
   */
  readonly firstPage?: 'left' | 'right';
  /**
   * Set when a book reads best in one orientation. In portrait, a landscape book
   * starts with a page that advises turning the device. Unset: both are fine.
   */
  readonly preferredOrientation?: 'landscape';
}

export type Face =
  | { readonly kind: 'cover' }
  | { readonly kind: 'page'; readonly index: number }
  | { readonly kind: 'endpaper' }
  /** Advice to turn the device to the book's preferred orientation. */
  | { readonly kind: 'orientation-hint' }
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
const orientationHint: Face = { kind: 'orientation-hint' };
const blank: Face = { kind: 'blank' };
const page = (index: number): Face => ({ kind: 'page', index });

/**
 * Spread: the cover leaf, then content pages two per leaf, then a closing leaf
 * whose back is the back cover. When the first page is on the left, the inside
 * of the cover holds it, and the inside of the back cover can hold the last. In
 * single mode every page is its own leaf and the back cover lies underneath all
 * leaves (see {@link baseFace}).
 */
export function buildLeaves(pageCount: number, mode: LayoutMode, layout: PageLayout = {}): Leaf[] {
  const pages = Array.from({ length: pageCount }, (_, i) => page(i));
  if (mode === 'single') {
    const hint = layout.preferredOrientation === 'landscape' ? [orientationHint] : [];
    return [cover, ...hint, ...pages].map((front) => ({ front, back: blank }));
  }
  const faces = layout.firstPage === 'left' ? [cover, ...pages] : [cover, endpaper, ...pages];
  if (layout.firstPage !== 'left' && faces.length % 2 === 1) faces.push(endpaper);
  if (faces.length % 2 === 0) faces.push(endpaper);
  faces.push(backCover);
  return Array.from({ length: faces.length / 2 }, (_, i) => ({
    front: faces[2 * i],
    back: faces[2 * i + 1],
  }));
}

/** What is visible underneath the last leaf, if anything. */
export function baseFace(mode: LayoutMode): Face | null {
  return mode === 'single' ? backCover : null;
}

/**
 * In a spread this is the left page, so a reader who switches to single mode
 * continues where their eyes started. The orientation hint counts as the first
 * page, and a spread of only endpapers (after an odd last page) as the last.
 */
export function locationOf(
  turned: number,
  mode: LayoutMode,
  pageCount: number,
  layout: PageLayout = {},
): Location {
  const leaves = buildLeaves(pageCount, mode, layout);
  if (turned <= 0) return { kind: 'cover' };
  if (turned >= leaves.length) return { kind: 'back-cover' };
  const faces = visibleFaces(leaves, turned, mode);
  if (faces.some((face) => face.kind === 'orientation-hint')) return { kind: 'page', index: 0 };
  return faces.find((face) => face.kind === 'page') ?? { kind: 'page', index: pageCount - 1 };
}

export function turnedFor(
  location: Location,
  mode: LayoutMode,
  pageCount: number,
  layout: PageLayout = {},
): number {
  const leaves = buildLeaves(pageCount, mode, layout);
  switch (location.kind) {
    case 'cover':
      return 0;
    case 'back-cover':
      return leaves.length;
    case 'page': {
      const index = Math.min(Math.max(location.index, 0), pageCount - 1);
      const isPage = (face: Face) => face.kind === 'page' && face.index === index;
      const leaf = leaves.findIndex(({ front, back }) => isPage(front) || isPage(back));
      // A page on the back of a leaf shows once that leaf is turned.
      return isPage(leaves[leaf].front) ? leaf : leaf + 1;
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

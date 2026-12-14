/**
 * Book art baked into image layers by `pnpm art bake` (scripts/bake.mjs).
 * Each book's `art/baked/index.ts` exports one of these per cover and page.
 */
export interface BakedArt {
  /** Bottom to top. */
  readonly layers: readonly ArtLayer[];
}

export interface ArtLayer {
  /** URL without width and extension; the image at width `w` is `<src>-<w>.webp`. */
  readonly src: string;
  /** Position and size on the 600 × 800 canvas: x, y, width, height. */
  readonly box: readonly [number, number, number, number];
  /** Pixel widths the layer is baked at, smallest first. */
  readonly widths: readonly number[];
  /** Resting opacity, when it isn't 1. */
  readonly opacity?: number;
  readonly motion?: ArtMotion;
}

/** An animated layer: its CSS animations, replayed with the Web Animations API. */
export interface ArtMotion {
  /** `transform-origin` relative to the layer box. */
  readonly origin: string;
  readonly animations: readonly ArtAnimation[];
}

export interface ArtAnimation {
  /** Keyframes as `Element.animate` takes them; lengths are in `cqw` of the art. */
  readonly keyframes: readonly Record<string, string | number>[];
  readonly timing: {
    readonly duration: number;
    readonly delay: number;
    readonly iterations: number | 'infinite';
    readonly direction: PlaybackDirection;
    readonly easing: string;
    readonly fill: FillMode;
  };
}

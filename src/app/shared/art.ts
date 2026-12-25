import {
  Component,
  booleanAttribute,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  untracked,
  viewChildren,
} from '@angular/core';
import { IMAGE_LOADER, ImageLoaderConfig, NgOptimizedImage } from '@angular/common';
import { ArtLayer, BakedArt } from '../core/baked-art';
import { Viewport } from '../core/viewport';

const CANVAS = { width: 600, height: 800 };

/** Baked files are named by pixel width: `<src>-<width>.webp`. */
export function bakedLoader({ src, width, loaderParams }: ImageLoaderConfig): string {
  return `${src}-${width ?? loaderParams?.['largest']}.webp`;
}

/**
 * Book art: the image layers `pnpm art bake` made from a cover or page SVG,
 * stacked on the 3:4 canvas. Animated layers move with the Web Animations API,
 * on transform and opacity only, so the browser never redraws the art.
 */
@Component({
  selector: 'app-art',
  imports: [NgOptimizedImage],
  providers: [{ provide: IMAGE_LOADER, useValue: bakedLoader }],
  host: {
    '[attr.role]': "label() ? 'img' : null",
    '[attr.aria-label]': 'label() ?? null',
    '[attr.aria-hidden]': "label() ? null : 'true'",
  },
  template: `
    @for (layer of layers(); track layer.src; let first = $first) {
      <div
        #layer
        class="layer"
        [style.left.%]="layer.left"
        [style.top.%]="layer.top"
        [style.width.%]="layer.width"
        [style.height.%]="layer.height"
        [style.opacity]="layer.opacity"
        [style.transform-origin]="layer.origin"
      >
        <img
          [ngSrc]="layer.src"
          [ngSrcset]="layer.srcset"
          [loaderParams]="{ largest: layer.largest }"
          [sizes]="layer.sizes"
          [priority]="priority() && first"
          [loading]="priority() && !first ? 'eager' : undefined"
          fill
          alt=""
        />
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
      overflow: hidden;
      container-type: inline-size;
      pointer-events: none;
    }

    .layer {
      position: absolute;
    }

    img {
      -webkit-user-drag: none;
    }
  `,
})
export class Art {
  readonly art = input.required<BakedArt>();
  /** What the art shows, for screen readers. Without a label the art is decorative. */
  readonly label = input<string>();
  /**
   * Load right away (covers), the bottom layer at high priority. Other art
   * loads when it nears the screen.
   */
  readonly priority = input(false, { transform: booleanAttribute });
  /**
   * How wide the art is shown, as an `<img sizes>` value. Lazy art measures
   * itself where the browser can (`sizes="auto"`); this is the fallback.
   */
  readonly sizes = input('100vw');

  private readonly reducedMotion = inject(Viewport).reducedMotion;
  private readonly layerElements = viewChildren<ElementRef<HTMLElement>>('layer');

  protected readonly layers = computed(() =>
    this.art().layers.map((layer) => {
      const [x, y, width, height] = layer.box;
      const share = width / CANVAS.width;
      return {
        src: layer.src,
        left: (x / CANVAS.width) * 100,
        top: (y / CANVAS.height) * 100,
        width: share * 100,
        height: (height / CANVAS.height) * 100,
        opacity: layer.opacity ?? null,
        origin: layer.motion?.origin ?? null,
        srcset: layer.widths.map((w) => `${w}w`).join(', '),
        largest: layer.widths.at(-1),
        sizes: share === 1 ? this.sizes() : `calc(${+share.toFixed(4)} * ${this.sizes()})`,
      };
    }),
  );

  constructor() {
    effect((onCleanup) => {
      const elements = this.layerElements();
      const layers = this.art().layers;
      if (this.reducedMotion()) return;
      const running = untracked(() => elements.flatMap((el, i) => play(el.nativeElement, layers[i])));
      onCleanup(() => running.forEach((animation) => animation.cancel()));
    });
  }
}

function play(element: HTMLElement, layer: ArtLayer | undefined): Animation[] {
  return (layer?.motion?.animations ?? []).map(({ keyframes, timing }) =>
    element.animate(
      keyframes.map((frame) => ({ ...frame })),
      { ...timing, iterations: timing.iterations === 'infinite' ? Infinity : timing.iterations },
    ),
  );
}

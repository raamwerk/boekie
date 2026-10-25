import { DestroyRef, Service, Signal, computed, inject, signal } from '@angular/core';
import { LayoutMode } from './leaves';

/** Media query driven state that decides how books are laid out and animated. */
@Service()
export class Viewport {
  /** Landscape screens show a two-page spread, portrait screens a single page. */
  readonly layoutMode: Signal<LayoutMode>;
  readonly reducedMotion: Signal<boolean>;

  constructor() {
    const landscape = this.matches('(min-aspect-ratio: 1/1)');
    this.reducedMotion = this.matches('(prefers-reduced-motion: reduce)');
    this.layoutMode = computed(() => (landscape() ? 'spread' : 'single'));
  }

  private matches(query: string): Signal<boolean> {
    const media = window.matchMedia(query);
    const value = signal(media.matches);
    const listener = (event: MediaQueryListEvent) => value.set(event.matches);
    media.addEventListener('change', listener);
    inject(DestroyRef).onDestroy(() => media.removeEventListener('change', listener));
    return value.asReadonly();
  }
}

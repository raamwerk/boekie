import { Service, computed, signal } from '@angular/core';

/** Whether a route's view transition (e.g. opening or closing a book) is running. */
@Service()
export class RouteTransition {
  private readonly count = signal(0);
  readonly running = computed(() => this.count() > 0);

  /** Called by the router for every view transition it starts (see app.config.ts). */
  track(transition: ViewTransition): void {
    this.count.update((count) => count + 1);
    void transition.finished.finally(() => this.count.update((count) => count - 1));
  }
}

import { DOCUMENT, DestroyRef, Service, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SwUpdate } from '@angular/service-worker';
import { filter, merge } from 'rxjs';

/** Knows when a new version of the app is ready to use. Created at startup (see app.config.ts),
 * because the service worker announces a new version only once. */
@Service()
export class AppUpdate {
  private readonly document = inject(DOCUMENT);
  private readonly updates = inject(SwUpdate);
  private readonly offered = signal(false);

  /** Whether to offer the user to reload into the new version. */
  readonly available = this.offered.asReadonly();

  constructor() {
    if (!this.updates.isEnabled) return;

    // In an unrecoverable state (files of the running version are gone) a reload is the cure too.
    merge(
      this.updates.versionUpdates.pipe(filter(({ type }) => type === 'VERSION_READY')),
      this.updates.unrecoverable,
    )
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.offered.set(true));

    // The service worker looks for a new version on every page load, but an installed app can
    // stay in memory for weeks. So look again whenever the user comes back to it.
    const check = () => {
      if (this.document.visibilityState === 'visible') {
        // Fails when offline; the next return to the app tries again.
        this.updates.checkForUpdate().catch(() => undefined);
      }
    };
    this.document.addEventListener('visibilitychange', check);
    inject(DestroyRef).onDestroy(() =>
      this.document.removeEventListener('visibilitychange', check),
    );
  }

  /** Loads the page again, which starts the newest version. */
  reload(): void {
    this.document.location.reload();
  }

  /** Withdraws the offer until the next new version. Any later page load updates anyway. */
  postpone(): void {
    this.offered.set(false);
  }
}

import { Component, inject } from '@angular/core';
import { AppUpdate } from '../core/app-update';

/** Offers to reload when a new version of the app is ready. Only the shelf shows it, so it never
 * interrupts a book or a game. */
@Component({
  selector: 'app-update-offer',
  template: `
    @if (update.available()) {
      <div
        class="mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-3xl bg-white px-5 py-3 text-lg font-medium shadow-lg"
      >
        <p>Er is een nieuwe versie van Boekie.</p>
        <div class="flex gap-2">
          <button
            type="button"
            class="min-h-12 cursor-pointer rounded-full bg-sun px-5 font-semibold outline-offset-2 outline-sea focus-visible:outline-4 active:scale-95"
            (click)="update.reload()"
          >
            Vernieuwen
          </button>
          <button
            type="button"
            class="min-h-12 cursor-pointer rounded-full px-4 outline-offset-2 outline-sea focus-visible:outline-4 active:scale-95"
            (click)="update.postpone()"
          >
            Later
          </button>
        </div>
      </div>
    }
  `,
  host: {
    // Always in the page, also when empty: screen readers only announce changes in a live region.
    role: 'status',
    class: 'sticky bottom-0 z-10 block px-4',
    '[class.pb-[max(1rem,env(safe-area-inset-bottom))]]': 'update.available()',
  },
})
export class UpdateOffer {
  protected readonly update = inject(AppUpdate);
}

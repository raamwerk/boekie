import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-button',
  imports: [RouterLink],
  template: `
    <a
      routerLink="/"
      aria-label="Terug naar de boekenplank"
      class="flex size-14 items-center justify-center rounded-full bg-white/60 text-ink shadow-md backdrop-blur-sm transition-transform duration-150 hover:bg-white/80 active:scale-90"
    >
      <svg viewBox="0 0 24 24" class="size-8" aria-hidden="true">
        <path
          d="M3.5 11.2 12 4l8.5 7.2"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M6 10v8.5a1.5 1.5 0 0 0 1.5 1.5H10v-5.2h4V20h2.5a1.5 1.5 0 0 0 1.5-1.5V10"
          fill="currentColor"
          fill-opacity="0.18"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linejoin="round"
        />
      </svg>
    </a>
  `,
  host: {
    class: 'fixed z-50',
    style: 'top: max(12px, env(safe-area-inset-top)); left: max(12px, env(safe-area-inset-left))',
  },
})
export class HomeButton {}

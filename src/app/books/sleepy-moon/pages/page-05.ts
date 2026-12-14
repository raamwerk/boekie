import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page05 } from '../art/baked';

/** Stars with sleepy little faces, gathering around the moon. */
const CLOSE_STARS = [
  { x: 120, y: 470, s: 1.3, d: 0 },
  { x: 480, y: 450, s: 1.1, d: -0.8 },
  { x: 90, y: 640, s: 0.9, d: -1.6 },
  { x: 510, y: 650, s: 1.4, d: -2.4 },
  { x: 300, y: 740, s: 1, d: -1.2 },
  { x: 200, y: 330, s: 0.8, d: -2 },
  { x: 420, y: 320, s: 0.85, d: -0.4 },
];

@Component({
  selector: 'app-sleepy-moon-page-05',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="De sterren komen dichterbij en knipperen zacht." />
    <p class="text top">
      De sterren komen dichterbij. Ze knipperen zacht: <em>aan, uit, aan, uit.</em>
    </p>
  `,
  styleUrl: '../book.css',
  styles: `
    .blink {
      animation: blink 2.4s steps(1, end) infinite;
    }
    @keyframes blink {
      50% {
        opacity: 0.35;
      }
    }
  `,
})
export class Page05 {
  protected readonly art = page05;
  protected readonly closeStars = CLOSE_STARS;
}

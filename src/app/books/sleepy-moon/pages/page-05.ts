import { Component } from '@angular/core';
import { SmDefs, SmMoon, SmStars } from '../art';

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
  imports: [SmDefs, SmMoon, SmStars],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>De sterren komen dichterbij en knipperen zacht.</title>
      <defs smDefs prefix="sm-p5" />
      <rect width="600" height="800" fill="url(#sm-p5-sky)" />
      <g smStars [seed]="25" [count]="35" />
      <circle cx="300" cy="560" r="230" fill="url(#sm-p5-glow)" />
      <g smMoon mood="awake" transform="translate(300 560) scale(1.05)" />

      @for (star of closeStars; track $index) {
        <g [attr.transform]="'translate(' + star.x + ' ' + star.y + ') scale(' + star.s + ')'">
          <g class="blink" [style.animation-delay.s]="star.d">
            <circle r="44" fill="#fff4c4" opacity="0.15" />
            <path
              d="M0 -40 L11 -13 L39 -12 L17 6 L25 33 L0 17 L-25 33 L-17 6 L-39 -12 L-11 -13Z"
              fill="#ffe27a"
              stroke="#ffcf4d"
              stroke-width="3"
              stroke-linejoin="round"
            />
            <path
              d="M-11 0 q4 4 8 0 M3 0 q4 4 8 0"
              fill="none"
              stroke="#6b4a1f"
              stroke-width="2.5"
              stroke-linecap="round"
            />
            <path
              d="M-4 9 q4 3 8 0"
              fill="none"
              stroke="#6b4a1f"
              stroke-width="2.5"
              stroke-linecap="round"
            />
          </g>
        </g>
      }
      <rect width="600" height="800" filter="url(#sm-p5-grain)" />
    </svg>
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
  protected readonly closeStars = CLOSE_STARS;
}

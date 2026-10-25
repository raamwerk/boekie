import { Component } from '@angular/core';
import { SmDefs, SmMoon, SmStars } from '../art';

@Component({
  selector: 'app-sleepy-moon-page-06',
  imports: [SmDefs, SmMoon, SmStars],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Een wolkje brengt een zachte grijze deken naar de maan.</title>
      <defs smDefs prefix="sm-p6" />
      <rect width="600" height="800" fill="url(#sm-p6-sky)" />
      <g smStars [seed]="26" [count]="40" [height]="600" />
      <circle cx="430" cy="220" r="190" fill="url(#sm-p6-glow)" />
      <g smMoon mood="awake" transform="translate(430 220) scale(0.85)" />

      <!-- The cloud, carrying a blanket -->
      <g class="float" transform="translate(190 450)">
        <g filter="url(#sm-p6-wash)">
          <path
            d="M-130 40 C-150 0 -110 -40 -70 -30 C-60 -80 10 -90 30 -50 C60 -80 120 -60 115 -15 C160 -10 165 50 120 60 C80 80 -100 85 -130 40Z"
            fill="#c9c6ff"
          />
          <path
            d="M-110 50 C-60 70 60 72 120 56"
            fill="none"
            stroke="#a7a3f0"
            stroke-width="10"
            stroke-linecap="round"
          />
        </g>
        <circle cx="-30" cy="0" r="7" fill="#3a2f5c" />
        <circle cx="30" cy="0" r="7" fill="#3a2f5c" />
        <path
          d="M-12 18 q12 10 24 0"
          fill="none"
          stroke="#3a2f5c"
          stroke-width="4"
          stroke-linecap="round"
        />
        <circle cx="-50" cy="16" r="10" fill="#ff9fb0" opacity="0.5" />
        <circle cx="50" cy="16" r="10" fill="#ff9fb0" opacity="0.5" />

        <!-- Blanket: soft grey with stitched squares -->
        <g transform="translate(70 -80) rotate(-14)">
          <path d="M0 0 C40 -10 100 -6 130 6 L120 96 C90 86 40 84 -6 92Z" fill="#9aa3c7" />
          <path
            d="M44 -4 L38 88 M88 0 L82 90 M-2 30 C40 22 100 26 128 36 M-4 62 C40 54 100 58 124 68"
            stroke="#d5dbf5"
            stroke-width="3"
            stroke-dasharray="6 6"
            fill="none"
          />
        </g>
      </g>
      <rect width="600" height="800" filter="url(#sm-p6-grain)" />
    </svg>
    <p class="text bottom">Een wolkje brengt een deken, zacht en grijs als een kussen.</p>
  `,
  styleUrl: '../book.css',
})
export class Page06 {}

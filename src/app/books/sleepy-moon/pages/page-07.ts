import { Component } from '@angular/core';
import { SmDefs, SmMoon, SmStars } from '../art';

@Component({
  selector: 'app-sleepy-moon-page-07',
  imports: [SmDefs, SmMoon, SmStars],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>De maan geeuwt, ingestopt onder de wolkendeken.</title>
      <defs smDefs prefix="sm-p7" />
      <rect width="600" height="800" fill="url(#sm-p7-sky)" />
      <g smStars [seed]="27" [count]="25" />
      <g transform="translate(0 50)">
        <circle cx="300" cy="360" r="250" fill="url(#sm-p7-glow)" />
        <g smMoon mood="yawn" transform="translate(300 360) scale(1.5)" />

        <!-- Tucked in under the blanket -->
        <g filter="url(#sm-p7-wash)">
          <path
            d="M60 470 C140 430 460 430 540 470 L560 600 C420 630 180 630 40 600Z"
            fill="#9aa3c7"
          />
          <path
            d="M30 600 C40 560 80 540 120 556 C140 520 210 516 230 552 C270 520 340 524 360 556 C400 526 470 530 490 566 C530 556 580 576 570 610 C440 650 160 650 30 600Z"
            fill="#c9c6ff"
          />
        </g>
        <path
          d="M150 460 L140 590 M260 448 L256 600 M370 448 L374 600 M470 462 L486 590"
          stroke="#d5dbf5"
          stroke-width="3"
          stroke-dasharray="6 7"
          fill="none"
        />
        <text x="430" y="250" fill="#c9d3ff" font-size="34" font-style="italic" opacity="0.8">
          z
        </text>
        <text x="460" y="210" fill="#c9d3ff" font-size="26" font-style="italic" opacity="0.6">
          z
        </text>
      </g>
      <rect width="600" height="800" filter="url(#sm-p7-grain)" />
    </svg>
    <p class="text top">De maan geeuwt. Héél langzaam gaan haar ogen dicht.</p>
  `,
  styleUrl: '../book.css',
})
export class Page07 {}

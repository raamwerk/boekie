import { Component } from '@angular/core';
import { SmDefs, SmMoon } from '../art';

@Component({
  selector: 'app-sleepy-moon-page-08',
  imports: [SmDefs, SmMoon],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>De zon komt op. De maan slaapt in de wolken.</title>
      <defs smDefs prefix="sm-p8" />
      <defs>
        <linearGradient id="sm-p8-dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3b4a99" />
          <stop offset="0.4" stop-color="#9d8ad0" />
          <stop offset="0.7" stop-color="#ffb3a7" />
          <stop offset="1" stop-color="#ffd98e" />
        </linearGradient>
        <radialGradient id="sm-p8-sun">
          <stop offset="0" stop-color="#fff2b0" />
          <stop offset="0.35" stop-color="#ffd166" stop-opacity="0.8" />
          <stop offset="1" stop-color="#ffb36b" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="800" fill="url(#sm-p8-dawn)" />
      <circle cx="300" cy="700" r="300" fill="url(#sm-p8-sun)" />
      <circle cx="300" cy="700" r="80" fill="#ffe08a" />

      <g filter="url(#sm-p8-wash)">
        <path d="M-20 680 C100 640 200 660 300 680 S500 640 640 670 V820 H-20Z" fill="#7d6bb8" />
        <path d="M-20 730 C120 700 240 715 340 735 S540 705 640 725 V820 H-20Z" fill="#5b4f9e" />
      </g>

      <!-- The moon asleep in a nest of clouds, high in the morning sky -->
      <g class="float">
        <g smMoon mood="asleep" transform="translate(420 300) scale(0.7)" />
        <g filter="url(#sm-p8-wash)">
          <path
            d="M310 340 C300 310 330 290 360 302 C376 274 420 274 434 300 C460 280 510 290 512 320 C540 324 546 356 520 366 C470 380 340 380 310 340Z"
            fill="#fde7f0"
          />
        </g>
      </g>
      <text x="470" y="215" fill="#5b4f9e" font-size="30" font-style="italic" opacity="0.7">z</text>

      <!-- Birds waking up -->
      <g fill="none" stroke="#5b4f9e" stroke-width="4" stroke-linecap="round">
        <path d="M110 420 q14 -14 28 0 q14 -14 28 0" />
        <path d="M180 470 q10 -10 20 0 q10 -10 20 0" />
      </g>
      <rect width="600" height="800" filter="url(#sm-p8-grain)" />
    </svg>
    <p class="text top dawn">En dan komt de zon op. Slaap lekker, maan. <em>Tot vanavond!</em></p>
  `,
  styleUrl: '../book.css',
  styles: `
    .dawn {
      text-shadow: 0 0.3cqw 1.6cqw rgb(40 30 90 / 0.7);
    }
  `,
})
export class Page08 {}

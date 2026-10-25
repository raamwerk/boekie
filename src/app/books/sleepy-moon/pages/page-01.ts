import { Component } from '@angular/core';
import { SmDefs, SmMoon, SmStars } from '../art';

@Component({
  selector: 'app-sleepy-moon-page-01',
  imports: [SmDefs, SmMoon, SmStars],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Een slapend dorpje in de nacht, met de maan hoog in de lucht.</title>
      <defs smDefs prefix="sm-p1" />
      <rect width="600" height="800" fill="url(#sm-p1-sky)" />
      <g smStars [seed]="21" [count]="45" [height]="420" />
      <circle cx="440" cy="190" r="190" fill="url(#sm-p1-glow)" />
      <g smMoon mood="awake" transform="translate(440 190) scale(0.8)" />

      <g filter="url(#sm-p1-wash)">
        <path d="M-20 470 C90 410 200 420 300 455 S500 400 640 440 V820 H-20Z" fill="#3a4a99" />
        <path d="M-20 540 C120 500 240 520 330 545 S520 500 640 530 V820 H-20Z" fill="#2a3a80" />
      </g>

      <!-- Sleeping houses: all windows dark. -->
      <g transform="translate(70 455)">
        <path d="M0 60 L0 18 L34 -12 L68 18 L68 60Z" fill="#1d2762" />
        <rect x="24" y="30" width="18" height="30" fill="#141c4d" />
        <rect x="46" y="24" width="12" height="12" fill="#141c4d" />
      </g>
      <g transform="translate(160 470) scale(0.8)">
        <path d="M0 60 L0 10 L40 -24 L80 10 L80 60Z" fill="#232e70" />
        <rect x="14" y="24" width="16" height="16" fill="#141c4d" />
        <rect x="50" y="24" width="16" height="16" fill="#141c4d" />
        <rect x="76" y="-18" width="10" height="22" fill="#232e70" />
      </g>
      <g transform="translate(390 470) scale(0.9)">
        <path d="M0 56 L0 14 L30 -14 L60 14 L60 56Z" fill="#1d2762" />
        <rect x="21" y="30" width="18" height="26" fill="#141c4d" />
      </g>

      <g filter="url(#sm-p1-wash)">
        <path d="M-20 600 C140 570 260 590 360 610 S540 580 640 600 V820 H-20Z" fill="#17225c" />
      </g>
      <rect width="600" height="800" filter="url(#sm-p1-grain)" />
    </svg>
    <p class="text bottom">Het is nacht. Alle dieren slapen. Maar de maan is nog wakker.</p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {}

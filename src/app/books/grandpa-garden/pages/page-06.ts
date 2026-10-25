import { Component } from '@angular/core';
import { GgDefs, GgSunflower } from '../art';

@Component({
  selector: 'app-grandpa-garden-page-06',
  imports: [GgDefs, GgSunflower],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Drie plantjes naast elkaar: klein, groter en nog groter.</title>
      <defs ggDefs prefix="gg-p6" />
      <g filter="url(#gg-p6-crayon)">
        <rect width="600" height="800" fill="#e6f4dc" opacity="0.7" />
        <path d="M-10 640 C160 620 300 630 420 640 S560 626 610 636 V810 H-10Z" fill="#7cc35e" />
        <g ggSunflower [height]="90" [bloom]="false" transform="translate(110 660)" />
        <g ggSunflower [height]="200" [bloom]="false" transform="translate(300 660)" />
        <g ggSunflower [height]="330" [bloom]="false" transform="translate(490 660)" />
        <!-- Pots -->
        <path
          d="M70 640 L80 700 H140 L150 640Z M260 640 L270 700 H330 L340 640Z M450 640 L460 700 H520 L530 640Z"
          fill="#d1495b"
        />
      </g>
      <!-- Little arrows: the plant keeps growing -->
      <g
        filter="url(#gg-p6-pencil)"
        fill="none"
        stroke="#3a3a4a"
        stroke-width="4"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M160 540 C190 500 220 490 240 488 M228 478 l14 10 l-14 10" />
        <path d="M350 420 C380 380 410 370 430 368 M418 358 l14 10 l-14 10" />
      </g>
    </svg>
    <p class="text top">
      Elke dag wordt het plantje groter. En groter. En <span class="big">groter.</span>
    </p>
  `,
  styleUrl: '../book.css',
})
export class Page06 {}

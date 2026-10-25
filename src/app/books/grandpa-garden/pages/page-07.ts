import { Component } from '@angular/core';
import { GgDefs, GgGrandpa, GgKid, GgSunflower } from '../art';

@Component({
  selector: 'app-grandpa-garden-page-07',
  imports: [GgDefs, GgGrandpa, GgKid, GgSunflower],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Een enorme zonnebloem, nog groter dan opa. Opa en het kind kijken omhoog.</title>
      <defs ggDefs prefix="gg-p7" />
      <g filter="url(#gg-p7-crayon)">
        <rect width="600" height="800" fill="#d8eefc" opacity="0.6" />
        <path d="M-10 680 C160 660 300 670 420 680 S560 666 610 676 V810 H-10Z" fill="#7cc35e" />
      </g>
      <g filter="url(#gg-p7-crayon)">
        <g class="nod"><g ggSunflower [height]="470" transform="translate(410 740)" /></g>
      </g>
      <g filter="url(#gg-p7-crayon)">
        <g ggGrandpa transform="translate(220 750) scale(0.9)" />
        <g ggKid [arms]="'up'" transform="translate(90 760) scale(0.85)" />
      </g>
      <!-- Measuring: the flower is taller than opa -->
      <g
        filter="url(#gg-p7-pencil)"
        fill="none"
        stroke="#3a3a4a"
        stroke-width="3"
        stroke-dasharray="8 8"
      >
        <path d="M150 425 H330" />
      </g>
    </svg>
    <p class="text top">Het is een zonnebloem!<br />Hij is nog groter dan opa.</p>
  `,
  styleUrl: '../book.css',
})
export class Page07 {}

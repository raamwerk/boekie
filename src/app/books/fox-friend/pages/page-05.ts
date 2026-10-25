import { Component } from '@angular/core';
import { FfBird, FfDefs, FfFox, FfTree } from '../art';

@Component({
  selector: 'app-fox-friend-page-05',
  imports: [FfDefs, FfFox, FfBird, FfTree],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Vogel vliegt weg, hoog de lucht in. Vos kijkt Vogel na.</title>
      <defs ffDefs prefix="ff-p5" />
      <rect width="600" height="800" fill="#bfe8fb" />
      <g filter="url(#ff-p5-cut)">
        <path
          transform="translate(40 250) scale(0.8)"
          d="M60 140 a40 40 0 0 1 70 -20 a46 46 0 0 1 80 18 a30 30 0 0 1 -4 50 h-136 a30 30 0 0 1 -10 -48Z"
          fill="#fffaf0"
        />
      </g>
      <g filter="url(#ff-p5-cut)" class="drift">
        <g ffBird transform="translate(400 390) rotate(-14) scale(0.9)" />
      </g>
      <path
        d="M220 520 C260 470 300 430 350 410"
        stroke="#ffffff"
        stroke-width="5"
        stroke-dasharray="4 14"
        stroke-linecap="round"
        fill="none"
        opacity="0.9"
      />
      <g filter="url(#ff-p5-cut)">
        <path d="M-10 560 C140 530 300 540 420 560 S560 540 610 550 V810 H-10Z" fill="#7cc35e" />
        <g ffTree [tone]="1" transform="translate(520 600) scale(0.9)" />
        <path d="M-10 640 C160 620 300 630 420 650 S560 630 610 640 V810 H-10Z" fill="#56a84a" />
        <g ffFox mood="hopeful" transform="translate(190 690) rotate(-4)" />
      </g>
      <rect width="600" height="800" filter="url(#ff-p5-paper)" />
    </svg>
    <p class="text top">Daar is <b>Vogel</b>! Maar Vogel vliegt weg, hoog in de lucht.</p>
  `,
  styleUrl: '../book.css',
})
export class Page05 {}

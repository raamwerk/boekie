import { Component } from '@angular/core';
import { FfDefs, FfFlower, FfFox, FfHare } from '../art';

@Component({
  selector: 'app-fox-friend-page-08',
  imports: [FfDefs, FfFox, FfHare, FfFlower],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Vos en Haas spelen samen tussen de bloemen.</title>
      <defs ffDefs prefix="ff-p8" />
      <rect width="600" height="800" fill="#ffd9b0" />
      <circle cx="300" cy="470" r="150" fill="#ffb703" filter="url(#ff-p8-cut)" />
      <g filter="url(#ff-p8-cut)">
        <path d="M-10 520 C120 490 260 500 380 520 S560 500 610 510 V810 H-10Z" fill="#9bd77d" />
        <path d="M-10 600 C160 580 300 590 420 610 S560 590 610 600 V810 H-10Z" fill="#56a84a" />
      </g>
      <g filter="url(#ff-p8-cut)">
        <g ffFlower transform="translate(60 640)" />
        <g ffFlower color="#118ab2" transform="translate(110 660) scale(0.8)" />
        <g ffFlower color="#ffd166" transform="translate(540 650)" />
        <g ffFlower color="#9b5de5" transform="translate(490 668) scale(0.8)" />
      </g>
      <g filter="url(#ff-p8-cut)">
        <g class="hop"><g ffFox mood="happy" transform="translate(220 640) rotate(-6)" /></g>
        <g class="hop" style="animation-delay: -0.8s">
          <g ffHare [happy]="true" transform="translate(390 640) rotate(6)" />
        </g>
      </g>
      <!-- Hearts -->
      <g fill="#ef476f" filter="url(#ff-p8-cut)" class="drift">
        <path d="M300 330 c-14 -22 -44 -8 -30 14 l30 26 l30 -26 c14 -22 -16 -36 -30 -14Z" />
        <path d="M250 270 c-8 -13 -26 -5 -18 8 l18 16 l18 -16 c8 -13 -10 -21 -18 -8Z" />
        <path d="M352 260 c-8 -13 -26 -5 -18 8 l18 16 l18 -16 c8 -13 -10 -21 -18 -8Z" />
      </g>
      <rect width="600" height="800" filter="url(#ff-p8-paper)" />
    </svg>
    <p class="text top">Vos en Haas spelen de hele dag. Nu is Vos niet meer alleen.</p>
  `,
  styleUrl: '../book.css',
})
export class Page08 {}

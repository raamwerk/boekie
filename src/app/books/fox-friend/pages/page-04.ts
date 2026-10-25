import { Component } from '@angular/core';
import { FfDefs, FfFox, FfHedgehog } from '../art';

@Component({
  selector: 'app-fox-friend-page-04',
  imports: [FfDefs, FfFox, FfHedgehog],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Vos raakt Egel aan en prikt zich aan zijn stekels.</title>
      <defs ffDefs prefix="ff-p4" />
      <rect width="600" height="800" fill="#e6f7d9" />
      <g filter="url(#ff-p4-cut)">
        <path d="M-10 560 C140 530 300 540 420 560 S560 540 610 550 V810 H-10Z" fill="#7cc35e" />
        <path d="M-10 690 C160 670 300 680 420 700 S560 680 610 690 V810 H-10Z" fill="#56a84a" />
      </g>
      <g filter="url(#ff-p4-cut)">
        <g ffHedgehog transform="translate(380 640) scale(1.2)" />
        <g ffFox mood="ouch" transform="translate(170 650) rotate(-6)" />
      </g>
      <!-- Ouch! -->
      <g filter="url(#ff-p4-cut)" transform="translate(270 420) rotate(-10)">
        <path
          d="M0 -60 L16 -26 L54 -40 L34 -6 L70 12 L30 18 L40 56 L8 30 L-18 62 L-18 22 L-58 26 L-30 -2 L-56 -34 L-16 -26Z"
          fill="#ffd166"
        />
        <text
          x="6"
          y="14"
          text-anchor="middle"
          font-family="Lilita One"
          font-size="36"
          fill="#e8591a"
        >
          AU!
        </text>
      </g>
      <rect width="600" height="800" filter="url(#ff-p4-paper)" />
    </svg>
    <p class="text top">
      Daar is <b>Egel</b>! ‘Wil jij mijn vriendje zijn?’ <b>‘Au!’</b> zegt Vos. Egel prikt.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Page04 {}

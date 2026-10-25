import { Component } from '@angular/core';
import { FfDefs, FfFox, FfTree } from '../art';

@Component({
  selector: 'app-fox-friend-page-02',
  imports: [FfDefs, FfFox, FfTree],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Vos kijkt omhoog naar een grote boom.</title>
      <defs ffDefs prefix="ff-p2" />
      <rect width="600" height="800" fill="#d9f2fb" />
      <g filter="url(#ff-p2-cut)">
        <path d="M-10 600 C140 570 300 580 420 600 S560 590 610 600 V810 H-10Z" fill="#56a84a" />
      </g>
      <g filter="url(#ff-p2-cut)" class="sway">
        <g ffTree [tone]="0" transform="translate(410 640) scale(2.3)" />
      </g>
      <g filter="url(#ff-p2-cut)">
        <g ffFox mood="hopeful" transform="translate(150 690)" />
      </g>
      <!-- A question hanging in the air -->
      <g filter="url(#ff-p2-cut)">
        <circle cx="210" cy="400" r="34" fill="#fffaf0" />
        <circle cx="186" cy="448" r="10" fill="#fffaf0" />
        <circle cx="176" cy="472" r="6" fill="#fffaf0" />
        <text
          x="210"
          y="416"
          text-anchor="middle"
          font-family="Lilita One"
          font-size="48"
          fill="#e8591a"
        >
          ?
        </text>
      </g>
      <rect width="600" height="800" filter="url(#ff-p2-paper)" />
    </svg>
    <p class="text top">‘Wil jij mijn vriendje zijn?’ vraagt Vos aan de boom. De boom zegt niks.</p>
  `,
  styleUrl: '../book.css',
})
export class Page02 {}

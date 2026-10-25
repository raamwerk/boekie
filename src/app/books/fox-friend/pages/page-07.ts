import { Component } from '@angular/core';
import { FfDefs, FfFox, FfHare, FfTree } from '../art';

@Component({
  selector: 'app-fox-friend-page-07',
  imports: [FfDefs, FfFox, FfHare, FfTree],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Haas komt vriendelijk aanlopen en zwaait naar Vos.</title>
      <defs ffDefs prefix="ff-p7" />
      <rect width="600" height="800" fill="#d6ecf5" />
      <circle cx="480" cy="300" r="56" fill="#ffd166" filter="url(#ff-p7-cut)" />
      <g filter="url(#ff-p7-cut)">
        <path d="M-10 500 C120 470 260 480 380 500 S560 480 610 490 V810 H-10Z" fill="#9bd77d" />
        <g ffTree [tone]="0" transform="translate(70 540) scale(1.05)" />
        <path d="M-10 600 C160 580 300 590 420 610 S560 590 610 600 V810 H-10Z" fill="#56a84a" />
      </g>
      <g filter="url(#ff-p7-cut)">
        <path d="M120 640 L130 570 L250 570 L260 640Z" fill="#8a5a33" />
        <ellipse cx="190" cy="570" rx="62" ry="14" fill="#c08a5a" />
        <g ffFox mood="hopeful" transform="translate(190 576) scale(0.85)" />
        <g class="hop"><g ffHare transform="translate(430 660) scale(1.05)" /></g>
      </g>
      <!-- "Hoi!" -->
      <g filter="url(#ff-p7-cut)">
        <path
          d="M360 330 h120 a24 24 0 0 1 24 24 v40 a24 24 0 0 1 -24 24 h-60 l-26 26 l2 -26 h-36 a24 24 0 0 1 -24 -24 v-40 a24 24 0 0 1 24 -24Z"
          fill="#fffaf0"
        />
        <text
          x="420"
          y="392"
          text-anchor="middle"
          font-family="Lilita One"
          font-size="40"
          fill="#e8591a"
        >
          Hoi!
        </text>
      </g>
      <rect width="600" height="800" filter="url(#ff-p7-paper)" />
    </svg>
    <p class="text top">‘Hoi,’ zegt een stem. Het is <b>Haas</b>. ‘Mag ik naast je zitten?’</p>
  `,
  styleUrl: '../book.css',
})
export class Page07 {}

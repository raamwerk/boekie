import { Component } from '@angular/core';
import { FfDefs, FfFlower, FfFox } from '../art';

@Component({
  selector: 'app-fox-friend-page-03',
  imports: [FfDefs, FfFox, FfFlower],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Vos praat met een grote grijze steen.</title>
      <defs ffDefs prefix="ff-p3" />
      <rect width="600" height="800" fill="#fde8c4" />
      <g filter="url(#ff-p3-cut)">
        <path d="M-10 500 C120 470 260 480 380 500 S560 480 610 490 V810 H-10Z" fill="#b5dd8f" />
        <path d="M-10 580 C160 560 300 570 420 590 S560 570 610 580 V810 H-10Z" fill="#7cc35e" />
      </g>
      <g filter="url(#ff-p3-cut)">
        <path
          d="M310 600 C300 520 340 460 420 450 C500 444 560 500 560 560 C560 590 540 604 520 604Z"
          fill="#9aa2ad"
        />
        <path
          d="M350 520 C370 490 400 480 430 482"
          stroke="#c2c8d0"
          stroke-width="10"
          fill="none"
          stroke-linecap="round"
        />
        <circle cx="480" cy="560" r="12" fill="#838b96" />
        <circle cx="440" cy="580" r="7" fill="#838b96" />
      </g>
      <g filter="url(#ff-p3-cut)">
        <g ffFlower color="#118ab2" transform="translate(560 620) scale(0.8)" />
        <g ffFlower transform="translate(60 640) scale(0.9)" />
        <g ffFox mood="hopeful" transform="translate(180 640)" />
      </g>
      <rect width="600" height="800" filter="url(#ff-p3-paper)" />
    </svg>
    <p class="text top">
      ‘Wil jij mijn vriendje zijn?’ vraagt Vos aan de steen. De steen zegt óók niks.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Page03 {}

import { Component } from '@angular/core';
import { FfDefs, FfFox, FfTree } from '../art';

@Component({
  selector: 'app-fox-friend-page-06',
  imports: [FfDefs, FfFox, FfTree],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Vos zit verdrietig op een boomstronk.</title>
      <defs ffDefs prefix="ff-p6" />
      <rect width="600" height="800" fill="#c9c3e6" />
      <circle cx="120" cy="330" r="56" fill="#ffd8a8" filter="url(#ff-p6-cut)" />
      <g filter="url(#ff-p6-cut)">
        <path d="M-10 500 C120 470 260 480 380 500 S560 480 610 490 V810 H-10Z" fill="#6f9b6a" />
        <g ffTree [tone]="2" transform="translate(500 540) scale(1.1)" />
        <path d="M-10 600 C160 580 300 590 420 610 S560 590 610 600 V810 H-10Z" fill="#4f7f55" />
      </g>
      <g filter="url(#ff-p6-cut)">
        <path d="M220 640 L230 560 L370 560 L380 640Z" fill="#8a5a33" />
        <ellipse cx="300" cy="560" rx="70" ry="16" fill="#c08a5a" />
        <ellipse cx="300" cy="560" rx="40" ry="8" fill="none" stroke="#8a5a33" stroke-width="4" />
        <g ffFox mood="sad" transform="translate(300 566) scale(0.95)" />
      </g>
      <rect width="600" height="800" filter="url(#ff-p6-paper)" />
    </svg>
    <p class="text top">Vos gaat zitten. Vos is een beetje verdrietig.</p>
  `,
  styleUrl: '../book.css',
})
export class Page06 {}

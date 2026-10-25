import { Component } from '@angular/core';
import { GgDefs, GgSun } from '../art';

@Component({
  selector: 'app-grandpa-garden-page-04',
  imports: [GgDefs, GgSun],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>De zon schijnt. Onder de grond wordt het zaadje warm.</title>
      <defs ggDefs prefix="gg-p4" />
      <g filter="url(#gg-p4-crayon)">
        <rect width="600" height="460" fill="#ffe8a3" opacity="0.7" />
        <rect y="460" width="600" height="340" fill="#8c5a2b" />
        <path d="M0 460 C120 440 240 452 360 460 S540 446 600 456 V480 H0Z" fill="#7cc35e" />
        <!-- Warm glow around the seed under the ground -->
        <circle cx="300" cy="620" r="70" fill="#ffb36b" opacity="0.6" />
        <circle cx="300" cy="620" r="40" fill="#ffd166" opacity="0.8" />
        <ellipse cx="300" cy="620" rx="12" ry="18" fill="#3a3a4a" transform="rotate(20 300 620)" />
        <path d="M296 610 l6 16" stroke="#f4f4f4" stroke-width="3" stroke-linecap="round" />
      </g>
      <g filter="url(#gg-p4-crayon)">
        <g ggSun transform="translate(300 300) scale(1.3)" />
      </g>
      <g
        filter="url(#gg-p4-pencil)"
        stroke="#f4a259"
        stroke-width="5"
        stroke-linecap="round"
        stroke-dasharray="2 14"
        fill="none"
      >
        <path d="M250 420 L280 560 M300 420 V550 M350 420 L320 560" />
      </g>
    </svg>
    <p class="text bottom">De zon schijnt. Het zaadje wordt warm.</p>
  `,
  styleUrl: '../book.css',
  styles: `
    .text {
      color: #fffdf6;
    }
  `,
})
export class Page04 {}

import { Component } from '@angular/core';
import { GgDefs, GgGrandpa, GgKid, GgSun, GgSunflower } from './art';

@Component({
  selector: 'app-grandpa-garden-cover',
  imports: [GgDefs, GgGrandpa, GgKid, GgSun, GgSunflower],
  template: `
    <svg class="art" viewBox="0 0 600 800" aria-hidden="true">
      <defs ggDefs prefix="gg-cover" />
      <rect width="600" height="800" fill="#fffdf6" />
      <!-- Animated parts get their own filtered group, so only they are re-filtered per frame. -->
      <g filter="url(#gg-cover-crayon)">
        <rect x="0" y="0" width="600" height="800" fill="#d8eefc" opacity="0.7" />
        <path d="M-10 640 C140 610 300 620 420 640 S560 620 610 630 V810 H-10Z" fill="#7cc35e" />
      </g>
      <g filter="url(#gg-cover-crayon)"><g ggSun transform="translate(500 330) scale(0.8)" /></g>
      <g filter="url(#gg-cover-crayon)">
        <g class="nod"><g ggSunflower [height]="320" transform="translate(140 700)" /></g>
      </g>
      <g filter="url(#gg-cover-crayon)">
        <g ggGrandpa [waving]="true" transform="translate(380 720) scale(0.95)" />
        <g ggKid [arms]="'up'" transform="translate(270 730) scale(0.9)" />
        <path d="M-10 720 C160 700 300 710 420 730 S560 710 610 720 V810 H-10Z" fill="#5d9c59" />
      </g>
    </svg>
    <h2 class="title">In de tuin<br />van <span>opa</span></h2>
  `,
  styleUrl: './book.css',
  styles: `
    .title {
      position: absolute;
      inset: 7cqw 6cqw auto;
      margin: 0;
      font-weight: 400;
      font-size: 14cqw;
      line-height: 0.95;
      text-align: center;
      color: #3a3a4a;
      rotate: -2deg;
    }

    .title span {
      color: #d1495b;
      font-size: 1.2em;
    }
  `,
})
export class GrandpaGardenCover {}

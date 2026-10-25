import { Component } from '@angular/core';
import { GgCloud, GgDefs } from '../art';

/** Raindrops: x position and animation delay (s). */
const DROPS = [
  { x: 150, d: 0 },
  { x: 200, d: -0.5 },
  { x: 250, d: -1 },
  { x: 300, d: -0.2 },
  { x: 350, d: -0.8 },
  { x: 400, d: -1.2 },
  { x: 450, d: -0.4 },
  { x: 180, d: -0.9 },
  { x: 330, d: -0.6 },
  { x: 420, d: -0.1 },
];

@Component({
  selector: 'app-grandpa-garden-page-03',
  imports: [GgDefs, GgCloud],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Een grijze wolk laat regen vallen op het bergje aarde met het zaadje.</title>
      <defs ggDefs prefix="gg-p3" />
      <g filter="url(#gg-p3-crayon)">
        <rect width="600" height="800" fill="#cdd9e5" opacity="0.6" />
        <g ggCloud color="#9aa8b8" transform="translate(300 270) scale(1.7)" />
        <path d="M-10 620 C160 600 300 610 420 620 S560 606 610 616 V810 H-10Z" fill="#7cc35e" />
        <path d="M200 640 C230 590 370 590 400 640Z" fill="#8c5a2b" />
        <!-- Stick with a label marking the spot -->
        <path d="M410 640 V540" stroke="#a8743f" stroke-width="8" stroke-linecap="round" />
        <rect
          x="380"
          y="520"
          width="60"
          height="36"
          fill="#fffdf6"
          stroke="#3a3a4a"
          stroke-width="3"
        />
        <circle cx="410" cy="538" r="8" fill="#ffc300" />
        <!-- Puddles -->
        <ellipse cx="130" cy="700" rx="60" ry="12" fill="#9fc9ea" />
        <ellipse cx="480" cy="720" rx="50" ry="10" fill="#9fc9ea" />
      </g>
      <g filter="url(#gg-p3-crayon)" fill="#3d7ab8">
        @for (drop of drops; track $index) {
          <path
            class="fall"
            [style.animation-delay.s]="drop.d"
            [attr.d]="'M' + drop.x + ' 400 q-9 16 0 22 q9 -6 0 -22Z'"
          />
        }
      </g>
    </svg>
    <p class="text bottom">De regen komt. <span class="sound">Plik, plak, plok.</span></p>
  `,
  styleUrl: '../book.css',
})
export class Page03 {
  protected readonly drops = DROPS;
}

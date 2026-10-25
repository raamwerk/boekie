import { Component } from '@angular/core';
import { GgDefs, GgGrandpa, GgKid, GgSun } from '../art';

@Component({
  selector: 'app-grandpa-garden-page-08',
  imports: [GgDefs, GgGrandpa, GgKid, GgSun],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>
        Opa en het kind zitten op een bankje en eten zonnebloempitjes. Een vogeltje kijkt mee.
      </title>
      <defs ggDefs prefix="gg-p8" />
      <g filter="url(#gg-p8-crayon)">
        <rect width="600" height="800" fill="#ffe8c2" opacity="0.7" />
      </g>
      <g filter="url(#gg-p8-crayon)">
        <g ggSun transform="translate(110 290) scale(0.7)" />
      </g>
      <g filter="url(#gg-p8-crayon)">
        <path d="M-10 640 C160 620 300 630 420 640 S560 626 610 636 V810 H-10Z" fill="#7cc35e" />
        <!-- Bench -->
        <path
          d="M120 600 H500 M120 560 H500"
          stroke="#a8743f"
          stroke-width="18"
          stroke-linecap="round"
        />
        <path
          d="M150 600 V680 M470 600 V680"
          stroke="#8c5a2b"
          stroke-width="14"
          stroke-linecap="round"
        />
        <g ggGrandpa transform="translate(380 690) scale(0.85)" />
        <g ggKid transform="translate(230 690) scale(0.9)" />
        <!-- The sunflower head between them, full of seeds -->
        <circle cx="300" cy="610" r="36" fill="#7a4a24" />
        <circle cx="300" cy="610" r="24" fill="#5b3418" />
        <!-- A little bird hoping for a seed -->
        <path
          d="M520 560 c0 -30 50 -30 50 0 c0 18 -16 24 -26 24 c-14 0 -24 -8 -24 -24Z"
          fill="#3d7ab8"
        />
        <path d="M568 552 l16 6 l-16 6Z" fill="#ffb703" />
        <circle cx="556" cy="548" r="4" fill="#3a3a4a" />
      </g>
      <!-- Seeds in the air -->
      <g filter="url(#gg-p8-crayon)" fill="#3a3a4a">
        <ellipse cx="268" cy="470" rx="6" ry="9" transform="rotate(30 268 470)" />
        <ellipse cx="340" cy="440" rx="6" ry="9" transform="rotate(-20 340 440)" />
        <ellipse cx="300" cy="500" rx="6" ry="9" />
      </g>
    </svg>
    <p class="text top">Opa en ik eten pitjes.<br />Volgend jaar planten we er nog meer.</p>
  `,
  styleUrl: '../book.css',
})
export class Page08 {}

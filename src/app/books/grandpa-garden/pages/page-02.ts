import { Component } from '@angular/core';
import { GgDefs } from '../art';

@Component({
  selector: 'app-grandpa-garden-page-02',
  imports: [GgDefs],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Twee handen leggen een piepklein zaadje in een kuiltje in de aarde.</title>
      <defs ggDefs prefix="gg-p2" />
      <g filter="url(#gg-p2-crayon)">
        <rect y="380" width="600" height="420" fill="#8c5a2b" />
        <path d="M0 380 C120 360 240 372 360 380 S540 366 600 376 V420 H0Z" fill="#a8743f" />
        <ellipse cx="300" cy="560" rx="110" ry="40" fill="#5b3418" />
        <!-- Pebbles and a worm -->
        <ellipse cx="90" cy="680" rx="20" ry="12" fill="#b9b0a4" />
        <ellipse cx="500" cy="470" rx="16" ry="10" fill="#b9b0a4" />
        <path
          d="M430 700 c10 -14 26 -14 32 0 s22 14 32 0"
          stroke="#f28b82"
          stroke-width="12"
          fill="none"
          stroke-linecap="round"
        />
        <circle cx="492" cy="698" r="3" fill="#3a3a4a" />
        <!-- Two arms reaching in: the child's yellow sleeve, opa's green one -->
        <path d="M20 250 L190 420" stroke="#ffd166" stroke-width="56" stroke-linecap="round" />
        <path d="M580 240 L420 420" stroke="#5d9c59" stroke-width="64" stroke-linecap="round" />
        <circle cx="222" cy="452" r="34" fill="#f2c6a0" />
        <path
          d="M244 474 l18 14 M236 482 l14 16"
          stroke="#f2c6a0"
          stroke-width="14"
          stroke-linecap="round"
        />
        <circle cx="388" cy="452" r="40" fill="#e9b48f" />
        <path
          d="M362 476 l-18 16 M372 486 l-12 18"
          stroke="#e9b48f"
          stroke-width="16"
          stroke-linecap="round"
        />
      </g>
      <!-- The seed, falling into its hole -->
      <g filter="url(#gg-p2-crayon)" class="grow">
        <ellipse cx="300" cy="530" rx="12" ry="18" fill="#3a3a4a" transform="rotate(20 300 530)" />
        <path d="M296 520 l6 16" stroke="#f4f4f4" stroke-width="3" stroke-linecap="round" />
      </g>
      <g
        filter="url(#gg-p2-pencil)"
        fill="none"
        stroke="#3a3a4a"
        stroke-width="3"
        stroke-linecap="round"
      >
        <path d="M250 520 l-20 -12 M350 520 l20 -12 M300 490 v-22" />
      </g>
    </svg>
    <p class="text top">We stoppen een zaadje in de grond. <span class="big">Heel klein!</span></p>
  `,
  styleUrl: '../book.css',
})
export class Page02 {}

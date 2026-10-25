import { Component } from '@angular/core';
import { GgCloud, GgDefs, GgGrandpa, GgKid } from '../art';

@Component({
  selector: 'app-grandpa-garden-page-01',
  imports: [GgDefs, GgKid, GgGrandpa, GgCloud],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Opa zwaait bij het hekje van zijn tuin. Het kind loopt naar hem toe.</title>
      <defs ggDefs prefix="gg-p1" />
      <g filter="url(#gg-p1-crayon)">
        <rect width="600" height="800" fill="#d8eefc" opacity="0.6" />
        <g ggCloud transform="translate(150 290) scale(0.8)" />
        <!-- Opa's house -->
        <path d="M330 600 V420 L440 330 L550 420 V600Z" fill="#f4a259" />
        <path
          d="M310 430 L440 316 L570 430"
          stroke="#a33b3b"
          stroke-width="18"
          fill="none"
          stroke-linecap="round"
        />
        <rect
          x="380"
          y="470"
          width="50"
          height="50"
          fill="#bfe3f7"
          stroke="#3a3a4a"
          stroke-width="5"
        />
        <rect x="460" y="500" width="50" height="100" fill="#8c5a2b" />
        <path d="M-10 600 C160 590 300 594 420 600 S560 596 610 600 V810 H-10Z" fill="#7cc35e" />
        <!-- Fence with a little gate -->
        <path
          d="M20 640 v-70 M60 640 v-70 M100 640 v-70 M140 640 v-70 M300 640 v-70 M340 640 v-70 M380 640 v-70 M420 640 v-70 M460 640 v-70 M500 640 v-70 M540 640 v-70 M580 640 v-70"
          stroke="#fff4e0"
          stroke-width="14"
          stroke-linecap="round"
        />
        <path
          d="M0 590 H150 M290 590 H600 M0 625 H150 M290 625 H600"
          stroke="#fff4e0"
          stroke-width="9"
        />
        <path
          d="M150 640 L200 560 M150 600 L210 590"
          stroke="#e8d6b8"
          stroke-width="9"
          stroke-linecap="round"
        />
        <g ggGrandpa [waving]="true" transform="translate(360 720) scale(0.9)" />
        <g ggKid transform="translate(180 740) scale(0.95)" />
      </g>
    </svg>
    <p class="text top">Ik ga naar opa.<br />Opa heeft een tuin.</p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {}

import { Component } from '@angular/core';
import { GgDefs, GgKid } from '../art';

@Component({
  selector: 'app-grandpa-garden-page-05',
  imports: [GgDefs, GgKid],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Het kind wijst blij naar een klein groen plantje dat uit de grond komt.</title>
      <defs ggDefs prefix="gg-p5" />
      <g filter="url(#gg-p5-crayon)">
        <rect width="600" height="800" fill="#d8eefc" opacity="0.6" />
        <path d="M-10 600 C160 580 300 590 420 600 S560 586 610 596 V810 H-10Z" fill="#7cc35e" />
        <path d="M330 620 C360 570 500 570 530 620Z" fill="#8c5a2b" />
        <g ggKid [arms]="'point'" transform="translate(190 700) scale(1.2)" />
      </g>
      <g filter="url(#gg-p5-crayon)" class="grow">
        <path
          d="M430 590 C428 560 432 540 430 520"
          stroke="#4f8f3a"
          stroke-width="8"
          fill="none"
          stroke-linecap="round"
        />
        <path d="M430 530 C410 500 380 500 370 512 C384 532 410 536 430 530Z" fill="#6fbf4f" />
        <path d="M430 524 C450 494 480 494 490 506 C476 526 450 530 430 524Z" fill="#6fbf4f" />
      </g>
      <!-- Sparkles of surprise -->
      <g filter="url(#gg-p5-pencil)" stroke="#ffb703" stroke-width="5" stroke-linecap="round">
        <path d="M430 450 v-30 M380 470 l-20 -20 M480 470 l20 -20" />
      </g>
    </svg>
    <p class="text top"><span class="big">Kijk!</span> Een groen blaadje!</p>
  `,
  styleUrl: '../book.css',
})
export class Page05 {}

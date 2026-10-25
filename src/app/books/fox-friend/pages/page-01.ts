import { Component } from '@angular/core';
import { FfDefs, FfFlower, FfFox, FfTree } from '../art';

@Component({
  selector: 'app-fox-friend-page-01',
  imports: [FfDefs, FfFox, FfTree, FfFlower],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Vos staat alleen in het bos, tussen de bomen.</title>
      <defs ffDefs prefix="ff-p1" />
      <rect width="600" height="800" fill="#cdeefc" />
      <g filter="url(#ff-p1-cut)">
        <path d="M-10 470 C100 420 220 440 320 470 S520 420 610 450 V810 H-10Z" fill="#9bd77d" />
        <g ffTree [tone]="2" transform="translate(70 540) scale(1.1)" />
        <g ffTree [tone]="0" transform="translate(200 520) scale(0.8)" />
        <g ffTree [tone]="1" transform="translate(470 530) scale(1.2)" />
        <g ffTree [tone]="2" transform="translate(570 560) scale(0.8)" />
        <path d="M-10 560 C140 520 260 540 360 570 S540 530 610 550 V810 H-10Z" fill="#56a84a" />
      </g>
      <g filter="url(#ff-p1-cut)">
        <g ffFlower transform="translate(120 640)" />
        <g ffFlower color="#ffd166" transform="translate(470 650) scale(0.9)" />
      </g>
      <g filter="url(#ff-p1-cut)">
        <g ffFox transform="translate(300 650) scale(1.15)" />
      </g>
      <rect width="600" height="800" filter="url(#ff-p1-paper)" />
    </svg>
    <p class="text top">Dit is <b>Vos</b>. Vos woont in het bos. Maar Vos is alleen.</p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {}

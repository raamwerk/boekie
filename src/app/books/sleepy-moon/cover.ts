import { Component } from '@angular/core';
import { SmDefs, SmMoon, SmStars } from './art';

@Component({
  selector: 'app-sleepy-moon-cover',
  imports: [SmDefs, SmMoon, SmStars],
  template: `
    <svg class="art" viewBox="0 0 600 800" aria-hidden="true">
      <defs smDefs prefix="sm-cover" />
      <rect width="600" height="800" fill="url(#sm-cover-sky)" />
      <g smStars [seed]="11" [count]="55" [height]="560" />
      <circle cx="300" cy="420" r="230" fill="url(#sm-cover-glow)" />
      <g class="float"><g smMoon mood="awake" transform="translate(300 420) scale(1.25)" /></g>
      <g filter="url(#sm-cover-wash)">
        <path d="M-20 700 C120 640 220 660 320 690 S520 650 640 690 V820 H-20Z" fill="#2c3d86" />
        <path d="M-20 740 C100 700 260 720 360 745 S540 720 640 735 V820 H-20Z" fill="#1a2864" />
      </g>
      <rect width="600" height="800" filter="url(#sm-cover-grain)" />
    </svg>
    <h2 class="title">De maan<br /><span>kan niet slapen</span></h2>
  `,
  styleUrl: './book.css',
  styles: `
    .title {
      position: absolute;
      inset: 7cqw 6cqw auto;
      margin: 0;
      text-align: center;
      font-size: 13.5cqw;
      font-weight: 650;
      line-height: 0.95;
      color: #ffe7a3;
      text-shadow: 0 0.6cqw 2.4cqw rgb(5 10 35 / 0.8);
    }

    .title span {
      display: block;
      margin-top: 1.5cqw;
      font-size: 8.4cqw;
      font-weight: 400;
      font-style: italic;
      color: #fdf3d8;
    }
  `,
})
export class SleepyMoonCover {}

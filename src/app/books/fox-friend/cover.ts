import { Component } from '@angular/core';
import { FfDefs, FfFlower, FfFox, FfTree } from './art';

@Component({
  selector: 'app-fox-friend-cover',
  imports: [FfDefs, FfFox, FfTree, FfFlower],
  template: `
    <svg class="art" viewBox="0 0 600 800" aria-hidden="true">
      <defs ffDefs prefix="ff-cover" />
      <rect width="600" height="800" fill="#ffe3a3" />
      <circle cx="485" cy="420" r="62" fill="#ffb703" filter="url(#ff-cover-cut)" />
      <g filter="url(#ff-cover-cut)">
        <path d="M-10 560 C120 500 240 520 330 560 S520 520 610 540 V810 H-10Z" fill="#7cc35e" />
        <g ffTree [tone]="2" transform="translate(90 600) scale(0.9)" />
        <g ffTree [tone]="1" transform="translate(520 610) scale(1.05)" />
        <path d="M-10 640 C140 600 260 620 360 650 S540 620 610 640 V810 H-10Z" fill="#38b26d" />
      </g>
      <g filter="url(#ff-cover-cut)">
        <g ffFlower transform="translate(160 720)" />
        <g ffFlower color="#118ab2" transform="translate(440 735) scale(0.9)" />
        <g ffFlower color="#ffd166" transform="translate(500 700) scale(0.8)" />
      </g>
      <g filter="url(#ff-cover-cut)" class="hop">
        <g ffFox mood="happy" transform="translate(300 700) scale(1.35)" />
      </g>
      <rect width="600" height="800" filter="url(#ff-cover-paper)" />
    </svg>
    <h2 class="title"><span>Vos</span> zoekt een vriendje</h2>
  `,
  styleUrl: './book.css',
  styles: `
    .title {
      position: absolute;
      inset: 6cqw 7cqw auto;
      margin: 0;
      text-align: center;
      font-family: 'Lilita One', sans-serif;
      font-weight: 400;
      font-size: 10cqw;
      line-height: 1;
      color: #4a2a12;
      text-wrap: balance;
    }

    .title span {
      display: block;
      font-size: 24cqw;
      color: #e8591a;
      text-shadow: 0 1cqw 0 #4a2a12;
      rotate: -4deg;
    }
  `,
})
export class FoxFriendCover {}

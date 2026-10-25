import { Component } from '@angular/core';
import { SmDefs, SmMoon, SmStars } from '../art';

@Component({
  selector: 'app-sleepy-moon-page-03',
  imports: [SmDefs, SmMoon, SmStars],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>Een uil op een tak zingt een liedje voor de maan.</title>
      <defs smDefs prefix="sm-p3" />
      <rect width="600" height="800" fill="url(#sm-p3-sky)" />
      <g smStars [seed]="23" [count]="40" [height]="500" />
      <circle cx="470" cy="160" r="160" fill="url(#sm-p3-glow)" />
      <g smMoon mood="awake" transform="translate(470 160) scale(0.65)" />

      <!-- Branch -->
      <g filter="url(#sm-p3-wash)">
        <path
          d="M-20 520 C80 500 180 500 330 470 C360 464 380 470 360 482 C260 520 140 540 -20 560Z"
          fill="#3b2a4a"
        />
        <path
          d="M200 500 C230 470 250 450 290 440"
          stroke="#3b2a4a"
          stroke-width="12"
          fill="none"
          stroke-linecap="round"
        />
        <ellipse cx="300" cy="432" rx="26" ry="12" fill="#2f5d5a" transform="rotate(-20 300 432)" />
        <ellipse cx="80" cy="500" rx="30" ry="12" fill="#2f5d5a" transform="rotate(15 80 500)" />
      </g>

      <!-- Owl -->
      <g transform="translate(170 400)">
        <ellipse cx="0" cy="40" rx="62" ry="78" fill="#8a6a55" />
        <ellipse cx="0" cy="62" rx="40" ry="50" fill="#d8bfa0" />
        <path d="M-50 -16 L-38 -50 L-20 -26Z M50 -16 L38 -50 L20 -26Z" fill="#8a6a55" />
        <circle cx="-24" cy="4" r="22" fill="#fff4d8" />
        <circle cx="24" cy="4" r="22" fill="#fff4d8" />
        <circle cx="-22" cy="6" r="10" fill="#2b2350" />
        <circle cx="26" cy="6" r="10" fill="#2b2350" />
        <circle cx="-19" cy="2" r="3" fill="#fff" />
        <circle cx="29" cy="2" r="3" fill="#fff" />
        <path d="M-8 24 L0 44 L8 24Z" fill="#f2a541" />
        <path
          d="M-30 50 q6 6 12 0 M-6 58 q6 6 12 0 M18 50 q6 6 12 0 M-18 78 q6 6 12 0 M6 78 q6 6 12 0"
          fill="none"
          stroke="#a58466"
          stroke-width="3"
          stroke-linecap="round"
        />
        <path
          d="M-24 112 l-6 10 M-16 112 v12 M16 112 v12 M24 112 l6 10"
          stroke="#f2a541"
          stroke-width="5"
          stroke-linecap="round"
        />
      </g>

      <!-- Song notes floating up to the moon -->
      <g fill="#ffe49a" class="float">
        <g transform="translate(260 330) rotate(-10)">
          <ellipse cx="0" cy="0" rx="11" ry="8" />
          <path d="M9 -2 V-40 q10 6 14 16" stroke="#ffe49a" stroke-width="4" fill="none" />
        </g>
        <g transform="translate(330 260) rotate(8) scale(0.8)">
          <ellipse cx="0" cy="0" rx="11" ry="8" />
          <path d="M9 -2 V-40 q10 6 14 16" stroke="#ffe49a" stroke-width="4" fill="none" />
        </g>
        <g transform="translate(380 300) rotate(-4) scale(0.65)">
          <ellipse cx="0" cy="0" rx="11" ry="8" />
          <path d="M9 -2 V-40 q10 6 14 16" stroke="#ffe49a" stroke-width="4" fill="none" />
        </g>
      </g>
      <rect width="600" height="800" filter="url(#sm-p3-grain)" />
    </svg>
    <p class="text bottom">
      De uil hoort het. ‘Zal ik een liedje voor je zingen?’ <em>Oehoe, oehoe…</em>
    </p>
  `,
  styleUrl: '../book.css',
})
export class Page03 {}

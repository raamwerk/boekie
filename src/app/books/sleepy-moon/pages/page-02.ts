import { Component } from '@angular/core';
import { SmDefs, SmMoon, SmStars } from '../art';

@Component({
  selector: 'app-sleepy-moon-page-02',
  imports: [SmDefs, SmMoon, SmStars],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>De maan zucht diep tussen de sterren.</title>
      <defs smDefs prefix="sm-p2" />
      <rect width="600" height="800" fill="url(#sm-p2-sky)" />
      <g smStars [seed]="22" [count]="60" />
      <circle cx="300" cy="500" r="260" fill="url(#sm-p2-glow)" />
      <g class="float"><g smMoon mood="sigh" transform="translate(300 500) scale(1.5)" /></g>

      <!-- A sigh drifting away. -->
      <g fill="none" stroke="#c9d3ff" stroke-width="4" stroke-linecap="round" opacity="0.7">
        <path d="M352 590 c30 10 50 -10 80 0 s40 20 70 6" />
        <path d="M370 616 c24 8 44 -6 66 2" opacity="0.6" />
      </g>
      <rect width="600" height="800" filter="url(#sm-p2-grain)" />
    </svg>
    <p class="text top">‘Ik kan niet slapen,’ zucht de maan. ‘Het is veel te stil.’</p>
  `,
  styleUrl: '../book.css',
})
export class Page02 {}

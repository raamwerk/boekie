import { Component } from '@angular/core';
import { SmDefs, SmMoon, SmStars } from '../art';

@Component({
  selector: 'app-sleepy-moon-page-04',
  imports: [SmDefs, SmMoon, SmStars],
  template: `
    <svg class="art" viewBox="0 0 600 800">
      <title>De maan kijkt met grote, ronde ogen.</title>
      <defs smDefs prefix="sm-p4" />
      <rect width="600" height="800" fill="url(#sm-p4-sky)" />
      <g smStars [seed]="24" [count]="30" />
      <circle cx="300" cy="300" r="320" fill="url(#sm-p4-glow)" />
      <g smMoon mood="wide" transform="translate(300 290) scale(1.85)" />
      <rect width="600" height="800" filter="url(#sm-p4-grain)" />
    </svg>
    <p class="text bottom">Maar de maan blijft wakker. Haar ogen zijn nog groot en rond.</p>
  `,
  styleUrl: '../book.css',
})
export class Page04 {}

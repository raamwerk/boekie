import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page03 } from '../art/baked';

/** Raindrops: x position and animation delay (s). */
const DROPS = [
  { x: 150, d: 0 },
  { x: 200, d: -0.5 },
  { x: 250, d: -1 },
  { x: 300, d: -0.2 },
  { x: 350, d: -0.8 },
  { x: 400, d: -1.2 },
  { x: 450, d: -0.4 },
  { x: 180, d: -0.9 },
  { x: 330, d: -0.6 },
  { x: 420, d: -0.1 },
];

@Component({
  selector: 'app-grandpa-garden-page-03',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Een grijze wolk laat regen vallen op het bergje aarde met het zaadje." />
    <p class="text bottom">De regen komt. <span class="sound">Plik, plak, plok.</span></p>
  `,
  styleUrl: '../book.css',
})
export class Page03 {
  protected readonly art = page03;
  protected readonly drops = DROPS;
}

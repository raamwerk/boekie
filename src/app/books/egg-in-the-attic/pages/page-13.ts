import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page13 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-13',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="Het trappenhuis, stil en schemerig. Oom Willem gaat de trap op en kijkt omhoog. Bovenaan staat de zolderdeur op een kier. In de kier zie je het puntje van een staart. Door het raam zie je de beertjes in de verte bessen plukken."
    />
  `,
  styleUrl: '../book.css',
})
export class Page13 {
  protected readonly art = page13;
}

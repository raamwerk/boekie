import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page03 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-03',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="Boven aan een heuvel. Tim staat met zijn rug naar het ei en telt zijn plan af op zijn vingers. Achter hem duwt Benny het ei weg. Pom ziet het gebeuren en neemt rustig een hap van haar groene appel."
    />
  `,
  styleUrl: '../book.css',
})
export class Page03 {
  protected readonly art = page03;
}

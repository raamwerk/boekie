import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page15 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-15',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="De zolder is leeg: een open la, stukjes eierschaal en de deken op de vloer. De beertjes staan in de deuropening. Tim en Benny schrikken; Tim houdt de mand vol bessen vast. Pom houdt een hand achter haar oor en luistert naar het geluid van beneden."
    />
  `,
  styleUrl: '../book.css',
})
export class Page15 {
  protected readonly art = page15;
}

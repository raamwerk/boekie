import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page11 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-11',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="Chaos op zolder. Jimmy draait rondjes achter zijn eigen staart aan. Een stapel dozen valt om, potten en pannen vliegen door de lucht. Benny vangt een pan, Pom duikt onder de deken, Tim roept door de zolderdeur."
    />
  `,
  styleUrl: '../book.css',
})
export class Page11 {
  protected readonly art = page11;
}

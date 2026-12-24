import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text12 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-12',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text evening">
      Jimmy heeft honger. Hij eet een sok. En nog een sok.
      <q class="tim">We gaan bessen plukken,</q> zegt Tim. <q class="pom">Stil zijn, Jimmy,</q> zegt Pom.
      En Benny? Benny is al weg.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text12 {
  protected readonly art = text12;
}

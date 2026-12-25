import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page01 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-01',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="Een bospad. Tim loopt in het midden en wijst de weg. Benny rent ver vooruit. Pom loopt achteraan en kijkt naar een lieveheersbeestje op een blad. Tussen de struiken, half verstopt, ligt iets groots en ronds."
    />
  `,
  styleUrl: '../book.css',
})
export class Page01 {
  protected readonly art = page01;
}

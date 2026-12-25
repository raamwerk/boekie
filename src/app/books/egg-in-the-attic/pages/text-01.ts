import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text01 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-01',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text morning">
      Drie beertjes wandelen door het bos. Tim weet de weg. Benny is al vooruit gerend. En Pom loopt
      achteraan, want er is zoveel te zien.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text01 {
  protected readonly art = text01;
}

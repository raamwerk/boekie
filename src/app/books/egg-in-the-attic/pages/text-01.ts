import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text01 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-01',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text morning">
      Drie beertjes wandelden door het bos. Tim wist de weg. Benny was al vooruit gerend. En Pom liep achteraan, want er
      was zoveel te zien.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text01 {
  protected readonly art = text01;
}

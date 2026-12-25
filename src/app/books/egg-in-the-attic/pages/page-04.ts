import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page04 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-04',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="Een lange heuvel met onderaan het huis, aan de rand van het bos. Het ei stuitert naar beneden. Tim rent erachteraan met zijn armen in de lucht, Benny juicht, Pom rent als laatste mee. In de verte ligt de boerderij van boer Hans."
    />
  `,
  styleUrl: '../book.css',
})
export class Page04 {
  protected readonly art = page04;
}

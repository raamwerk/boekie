import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page14 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-14',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="Jimmy staat op de kist van pagina 10, zodat hij even hoog is als oom Willem. Ze staan tegenover elkaar, allebei gillend met wijd open mond en hun armen in de lucht, in precies dezelfde houding."
    />
  `,
  styleUrl: '../book.css',
})
export class Page14 {
  protected readonly art = page14;
}

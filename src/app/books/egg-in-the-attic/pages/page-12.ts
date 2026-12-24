import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page12 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-12',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="Jimmy zit in een open la met een sok in zijn bek; een tweede sok bungelt over de rand. Pom aait hem gedag en legt een vinger op haar eigen mond. Tim heeft een mandje vast. Van Benny zie je alleen nog een been, dat door de zolderdeur verdwijnt."
    />
  `,
  styleUrl: '../book.css',
})
export class Page12 {
  protected readonly art = page12;
}

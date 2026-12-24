import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page10 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-10',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="Jimmy staat op een kist en brult zo hard als hij kan. De beertjes houden hun oren vast. Tim roept door de zolderdeur, Pom houdt geschrokken haar buik vast."
    />
  `,
  styleUrl: '../book.css',
})
export class Page10 {
  protected readonly art = page10;
}

import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page05 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-05',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="Binnen in huis. Op de voorgrond zit oom Willem in zijn stoel achter een grote krant; hij ziet niets. Achter hem duwen de drie beertjes het ei de trap op: Benny duwt, Tim trekt, Pom houdt een vinger voor haar mond."
    />
  `,
  styleUrl: '../book.css',
})
export class Page05 {
  protected readonly art = page05;
}

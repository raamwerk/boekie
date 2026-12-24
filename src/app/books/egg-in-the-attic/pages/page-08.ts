import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page08 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-08',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="De grote verrassing. Het ei is opengebroken en Jimmy staat tussen de schalen, met een stuk eierschaal op zijn hoofd en zijn bek wijd open. De beertjes zijn van verbazing achterovergevallen."
    />
  `,
  styleUrl: '../book.css',
})
export class Page08 {
  protected readonly art = page08;
}

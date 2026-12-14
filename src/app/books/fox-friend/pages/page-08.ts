import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page08 } from '../art/baked';

@Component({
  selector: 'app-fox-friend-page-08',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Vos en Haas spelen samen tussen de bloemen." />
    <p class="text top">Vos en Haas spelen de hele dag. Nu is Vos niet meer alleen.</p>
  `,
  styleUrl: '../book.css',
})
export class Page08 {
  protected readonly art = page08;
}

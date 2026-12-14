import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page04 } from '../art/baked';

@Component({
  selector: 'app-sleepy-moon-page-04',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="De maan kijkt met grote, ronde ogen." />
    <p class="text bottom">Maar de maan blijft wakker. Haar ogen zijn nog groot en rond.</p>
  `,
  styleUrl: '../book.css',
})
export class Page04 {
  protected readonly art = page04;
}

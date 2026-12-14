import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page01 } from '../art/baked';

@Component({
  selector: 'app-sleepy-moon-page-01',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Een slapend dorpje in de nacht, met de maan hoog in de lucht." />
    <p class="text bottom">Het is nacht. Alle dieren slapen. Maar de maan is nog wakker.</p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {
  protected readonly art = page01;
}

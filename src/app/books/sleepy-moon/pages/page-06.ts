import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page06 } from '../art/baked';

@Component({
  selector: 'app-sleepy-moon-page-06',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Een wolkje brengt een zachte grijze deken naar de maan." />
    <p class="text bottom">Een wolkje brengt een deken, zacht en grijs als een kussen.</p>
  `,
  styleUrl: '../book.css',
})
export class Page06 {
  protected readonly art = page06;
}

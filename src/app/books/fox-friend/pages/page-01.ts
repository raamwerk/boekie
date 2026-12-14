import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page01 } from '../art/baked';

@Component({
  selector: 'app-fox-friend-page-01',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Vos staat alleen in het bos, tussen de bomen." />
    <p class="text top">Dit is <b>Vos</b>. Vos woont in het bos. Maar Vos is alleen.</p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {
  protected readonly art = page01;
}

import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page02 } from '../art/baked';

@Component({
  selector: 'app-grandpa-garden-page-02',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Twee handen leggen een piepklein zaadje in een kuiltje in de aarde." />
    <p class="text top">We stoppen een zaadje in de grond. <span class="big">Heel klein!</span></p>
  `,
  styleUrl: '../book.css',
})
export class Page02 {
  protected readonly art = page02;
}

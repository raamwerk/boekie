import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page05 } from '../art/baked';

@Component({
  selector: 'app-fox-friend-page-05',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Vogel vliegt weg, hoog de lucht in. Vos kijkt Vogel na." />
    <p class="text top">Daar is <b>Vogel</b>! Maar Vogel vliegt weg, hoog in de lucht.</p>
  `,
  styleUrl: '../book.css',
})
export class Page05 {
  protected readonly art = page05;
}

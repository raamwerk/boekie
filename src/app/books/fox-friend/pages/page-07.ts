import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page07 } from '../art/baked';

@Component({
  selector: 'app-fox-friend-page-07',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Haas zit bij Vos en zwaait vriendelijk." />
    <p class="text top">‘Hoi,’ zegt een stem. Het is <b>Haas</b>. ‘Mag ik naast je zitten?’</p>
  `,
  styleUrl: '../book.css',
})
export class Page07 {
  protected readonly art = page07;
}

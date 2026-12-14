import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page03 } from '../art/baked';

@Component({
  selector: 'app-fox-friend-page-03',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Vos praat met een grote grijze steen." />
    <p class="text top">
      ‘Wil jij mijn vriendje zijn?’ vraagt Vos aan de steen. De steen zegt óók niks.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Page03 {
  protected readonly art = page03;
}

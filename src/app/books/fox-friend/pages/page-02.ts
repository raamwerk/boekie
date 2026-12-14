import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page02 } from '../art/baked';

@Component({
  selector: 'app-fox-friend-page-02',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Vos kijkt omhoog naar een grote boom." />
    <p class="text top">‘Wil jij mijn vriendje zijn?’ vraagt Vos aan de boom. De boom zegt niks.</p>
  `,
  styleUrl: '../book.css',
})
export class Page02 {
  protected readonly art = page02;
}

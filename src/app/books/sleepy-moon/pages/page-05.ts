import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page05 } from '../art/baked';

@Component({
  selector: 'app-sleepy-moon-page-05',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="De sterren komen dichterbij en twinkelen zacht." />
    <p class="text top">
      De sterren komen dichterbij. Ze twinkelen zacht.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Page05 {
  protected readonly art = page05;
}

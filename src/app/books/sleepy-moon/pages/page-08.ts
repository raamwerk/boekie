import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page08 } from '../art/baked';

@Component({
  selector: 'app-sleepy-moon-page-08',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="De zon komt op. De maan slaapt in de wolken." />
    <p class="text top dawn">En dan komt de zon op. Slaap lekker, maan. <em>Tot vanavond!</em></p>
  `,
  styleUrl: '../book.css',
  styles: `
    .dawn {
      text-shadow: 0 0.3cqw 1.6cqw rgb(40 30 90 / 0.7);
    }
  `,
})
export class Page08 {
  protected readonly art = page08;
}

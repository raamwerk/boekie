import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page03 } from '../art/baked';

@Component({
  selector: 'app-sleepy-moon-page-03',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Een uil op een tak zingt een liedje voor de maan." />
    <p class="text bottom">
      De uil hoort het. ‘Zal ik een liedje voor je zingen?’ <em>Oehoe, oehoe…</em>
    </p>
  `,
  styleUrl: '../book.css',
})
export class Page03 {
  protected readonly art = page03;
}

import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page07 } from '../art/baked';

@Component({
  selector: 'app-sleepy-moon-page-07',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="De maan geeuwt, ingestopt onder de wolkendeken." />
    <p class="text top">De maan geeuwt. Héél langzaam gaan haar ogen dicht.</p>
  `,
  styleUrl: '../book.css',
})
export class Page07 {
  protected readonly art = page07;
}

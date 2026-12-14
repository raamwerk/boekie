import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page02 } from '../art/baked';

@Component({
  selector: 'app-sleepy-moon-page-02',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="De maan zucht diep tussen de sterren." />
    <p class="text top">‘Ik kan niet slapen,’ zucht de maan. ‘Het is veel te stil.’</p>
  `,
  styleUrl: '../book.css',
})
export class Page02 {
  protected readonly art = page02;
}

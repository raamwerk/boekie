import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page04 } from '../art/baked';

@Component({
  selector: 'app-grandpa-garden-page-04',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="De zon schijnt. Onder de grond wordt het zaadje warm." />
    <p class="text bottom">De zon schijnt. Het zaadje wordt warm.</p>
  `,
  styleUrl: '../book.css',
})
export class Page04 {
  protected readonly art = page04;
}

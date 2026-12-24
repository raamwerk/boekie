import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text14 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-14',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text evening">
      <q class="willem scream">AAAAAH!</q> gilt oom Willem. <q class="jimmy scream">AAAAAH!</q> gilt Jimmy.
      Dan is het stil. En dan krijgt oom Willem een lik.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text14 {
  protected readonly art = text14;
}

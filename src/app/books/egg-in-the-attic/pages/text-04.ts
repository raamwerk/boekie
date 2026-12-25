import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text04 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-04',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text morning">
      Het ei rolt het pad af. De heuvel af. Steeds sneller! <q class="tim">Stop!</q> roept Tim.
      <q class="benny">Harder!</q> roept Benny. <em class="sound">BONK!</em>
      <q class="pom">We zijn thuis,</q> zegt Pom.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text04 {
  protected readonly art = text04;
}

import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text16 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-16',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text long evening">
      <q class="willem">Niks, beertjes!</q> roept oom Willem. Er staat een bordje voor Tim. Een bordje voor Benny.
      Een bordje voor Pom. En een extra bordje, voor Jimmy.
      <q class="willem">We eten pannenkoeken,</q> zegt oom Willem.
      <q class="willem">Met jullie bessen. En géén gebakken ei.</q>
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text16 {
  protected readonly art = text16;
}

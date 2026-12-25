import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text13 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-13',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text evening">
      Het is stil in huis. Heel stil. <em class="sound">BOEM!</em>
      <q class="willem">Wat hoor ik daar?</q> roept oom Willem. Niemand roept iets terug.
      <q class="willem">Tim? Benny? Pom?</q> Oom Willem gaat de trap op, tree voor tree.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text13 {
  protected readonly art = text13;
}

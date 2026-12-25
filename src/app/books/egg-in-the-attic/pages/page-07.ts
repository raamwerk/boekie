import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page07 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-07',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="Dichtbij: het ei met een grote barst, en licht dat erdoorheen schijnt. De drie gezichten eromheen: Benny geschrokken, Tim met grote ogen, Pom blij."
    />
  `,
  styleUrl: '../book.css',
})
export class Page07 {
  protected readonly art = page07;
}

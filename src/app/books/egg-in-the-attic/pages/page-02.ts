import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page02 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-02',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="Het ei ligt tussen de varens, bijna zo groot als Pom. Benny staat erbovenop alsof het een rots is. Pom legt een oor tegen het ei. Tim kijkt verbaasd toe."
    />
  `,
  styleUrl: '../book.css',
})
export class Page02 {
  protected readonly art = page02;
}

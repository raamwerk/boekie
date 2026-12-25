import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text07 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-07',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text afternoon">
      <em class="sound">Krak.</em> Er komt een barst in het ei. <q class="benny">Het ei is stuk,</q>
      fluistert Benny. <q class="pom">Nee,</q> fluistert Pom.
      <q class="pom">Het ei gaat uitkomen.</q>
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text07 {
  protected readonly art = text07;
}

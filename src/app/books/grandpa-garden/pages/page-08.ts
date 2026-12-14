import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page08 } from '../art/baked';

@Component({
  selector: 'app-grandpa-garden-page-08',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Opa en het kind zitten op een bankje en eten zonnebloempitjes. Een vogeltje kijkt mee." />
    <p class="text top">Opa en ik eten pitjes.<br />Volgend jaar planten we er nog meer.</p>
  `,
  styleUrl: '../book.css',
})
export class Page08 {
  protected readonly art = page08;
}

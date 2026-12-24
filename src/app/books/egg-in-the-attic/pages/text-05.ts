import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text05 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-05',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text morning">
      <q class="tim">Sst,</q> fluistert Tim.
      <q class="tim">Oom Willem mag het niet weten. Hij is dol op gebakken ei.</q> Ze duwen en ze
      hijgen, tree voor tree, helemaal naar de zolder.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text05 {
  protected readonly art = text05;
}

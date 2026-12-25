import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text03 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-03',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text morning">
      <q class="tim">Het is koud,</q> zegt Tim.
      <q class="tim">Het moet mee naar huis. Ik heb een plan. Eerst zoeken we een kar. En dan…</q>
      Maar Benny duwt al. Het ei wiebelt. Het ei kantelt. En daar gaat het ei!
      <q class="pom">Dat is ook een plan,</q> zegt Pom.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text03 {
  protected readonly art = text03;
}

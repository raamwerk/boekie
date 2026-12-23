import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text03 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-03',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text morning">
      "Het is koud," zegt Tim. "Het moet mee naar huis. Ik heb een plan. Eerst zoeken we een kar. En
      dan…" Maar Benny duwt al. Het ei wiebelt. Het ei kantelt. En daar gaat het ei! "Dat is ook een
      plan," zegt Pom.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text03 {
  protected readonly art = text03;
}

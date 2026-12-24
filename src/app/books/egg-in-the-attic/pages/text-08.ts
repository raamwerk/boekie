import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text08 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-08',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text afternoon">
      Eerst komt er een staart. Dan een poot. Dan een heleboel tandjes.
      <q class="benny">Een kip!</q> roept Benny. <q class="pom">Een dino!</q> roept Pom.
      <q class="tim">Een T-rex,</q> zegt Tim.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text08 {
  protected readonly art = text08;
}

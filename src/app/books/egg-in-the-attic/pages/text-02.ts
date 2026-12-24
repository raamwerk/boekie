import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text02 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-02',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text morning">
      <q class="pom">Kijk!</q> roept Pom. <q class="pom">Wat is dat?</q> Benny komt teruggerend en
      klimt er meteen bovenop. <q class="benny">Wauw!</q> roept hij.
      <q class="benny">Wat een grote steen!</q> Tim kijkt eens goed. <q class="tim">Nee,</q> zegt
      hij. <q class="tim">Dat is een ei!</q>
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text02 {
  protected readonly art = text02;
}

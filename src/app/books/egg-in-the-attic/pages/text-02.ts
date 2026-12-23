import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text02 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-02',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text morning">
      "Kijk!" roept Pom. "Wat is dat?" Benny komt teruggerend en klimt er meteen bovenop. "Wauw!"
      roept hij. "Wat een grote steen!" Tim kijkt eens goed. "Nee," zegt hij. "Dat is een ei!"
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text02 {
  protected readonly art = text02;
}

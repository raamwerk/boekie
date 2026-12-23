import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text02 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-02',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text morning">
      "Kijk!" riep Pom. "Wat is dat?" Benny kwam teruggerend en klom er meteen bovenop. "Wauw!" riep
      hij. "Wat een grote steen!" Tim keek eens goed. "Nee," zei hij. "Dat is een ei!"
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text02 {
  protected readonly art = text02;
}

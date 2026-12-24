import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text04 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-text-04',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text morning">
      Het ei rolt het pad af. De heuvel af. Steeds sneller! "Stop!" roept Tim. "Harder!" roept
      Benny. <em class="sound">BONK!</em> "We zijn thuis," zegt Pom.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text04 {
  protected readonly art = text04;
}

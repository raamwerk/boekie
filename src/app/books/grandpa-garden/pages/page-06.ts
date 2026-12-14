import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page06 } from '../art/baked';

@Component({
  selector: 'app-grandpa-garden-page-06',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Drie plantjes naast elkaar: klein, groter en nog groter." />
    <p class="text top">
      Elke dag wordt het plantje groter. En groter. En <span class="big">groter.</span>
    </p>
  `,
  styleUrl: '../book.css',
})
export class Page06 {
  protected readonly art = page06;
}

import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page06 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-06',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="De zolder, met oude spullen en een dakraam. Het ei ligt in een nest van kussens onder een deken. De beertjes zitten er dicht omheen. Tim roept door de open zolderdeur naar beneden, Benny kijkt verontwaardigd omdat hij de schuld krijgt."
    />
  `,
  styleUrl: '../book.css',
})
export class Page06 {
  protected readonly art = page06;
}

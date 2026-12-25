import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page16 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-16',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="De warme keuken. Jimmy zit op een stapel boeken aan tafel, met een servet om en zijn wangen vol pannenkoek. Oom Willem staat met de koekenpan bij de tafel en knipoogt naar de beertjes, die in de deuropening staan en verbaasd naar Jimmy kijken. Tim heeft de mand vol bessen vast. Voor iedereen staat er een bordje met een pannenkoek, nog zonder bessen."
    />
  `,
  styleUrl: '../book.css',
})
export class Page16 {
  protected readonly art = page16;
}

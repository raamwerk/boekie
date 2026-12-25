import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text15 } from '../art/baked';
import { Together } from '../together';

@Component({
  selector: 'app-egg-in-the-attic-text-15',
  imports: [Art, Together],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text evening">
      De beertjes komen thuis met een mand vol bessen. Maar de zolder is leeg. Geen Jimmy!
      <em class="sound row">Smak. Smak. Smak.</em>
      <q class="together"><app-egg-in-the-attic-together text="Wat horen we daar?" /></q> roepen de beertjes.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text15 {
  protected readonly art = text15;
}

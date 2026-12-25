import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text06 } from '../art/baked';
import { Together } from '../together';

@Component({
  selector: 'app-egg-in-the-attic-text-06',
  imports: [Art, Together],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text afternoon">
      Op zolder krijgt het ei een warme deken. <em class="sound">Tik. Tik. Tik.</em>
      <q class="willem">Wat hoor ik daar?</q> roept oom Willem van beneden.
      <q class="together"><app-egg-in-the-attic-together text="Niks, oom Willem!" /></q> roepen de
      beertjes. <q class="tim">Dat is Benny maar,</q> roept Tim.
      <q class="tim">Hij klappertandt!</q>
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text06 {
  protected readonly art = text06;
}

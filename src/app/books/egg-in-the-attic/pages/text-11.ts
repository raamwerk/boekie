import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text11 } from '../art/baked';
import { Together } from '../together';

@Component({
  selector: 'app-egg-in-the-attic-text-11',
  imports: [Art, Together],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text long afternoon">
      Dan ontdekt Jimmy zijn staart. <em class="sound">BOEM! KLETTER! RINKELDEKINKEL!</em>
      <q class="willem">Wat hoor ik daar?</q> roept oom Willem.
      <q class="together"><app-egg-in-the-attic-together text="Niks, oom Willem!" /></q> roepen de beertjes.
      <q class="tim">Dat is Benny maar,</q> roept Tim. <q class="tim">Hij speelt dat hij een olifant is!</q>
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text11 {
  protected readonly art = text11;
}

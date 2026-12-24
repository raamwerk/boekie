import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text10 } from '../art/baked';
import { Together } from '../together';

@Component({
  selector: 'app-egg-in-the-attic-text-10',
  imports: [Art, Together],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text long afternoon">
      <q class="benny">Zou oom Willem ook dol zijn op gebakken dino?</q> vraagt Benny. Dat weten ze niet.
      Dus blijft Jimmy geheim. <em class="jimmy roar">ROAAAR!</em>
      <q class="willem">Wat hoor ik daar?</q> roept oom Willem.
      <q class="together"><app-egg-in-the-attic-together text="Niks, oom Willem!" /></q> roepen de beertjes.
      <q class="tim">Dat is Pom maar,</q> roept Tim. <q class="tim">Haar buik knort!</q>
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text10 {
  protected readonly art = text10;
}

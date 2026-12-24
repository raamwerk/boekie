import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { text09 } from '../art/baked';
import { Together } from '../together';

@Component({
  selector: 'app-egg-in-the-attic-text-09',
  imports: [Art, Together],
  template: `
    <app-art class="art" [art]="art" />
    <p class="text long afternoon">
      <q class="tim">Hij moet een naam,</q> zegt Tim. <q class="tim">Professor Theodorus.</q> De dino gaapt.
      <q class="benny">Beukerbas!</q> roept Benny. De dino niest. <q class="pom">Jimmy,</q> zegt Pom zacht. De dino kijkt op.
      Hij springt zo bij Pom op schoot. <q class="together"><app-egg-in-the-attic-together text="Jimmy!" /></q> roepen de beertjes.
      En vanaf nu heet hij Jimmy.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Text09 {
  protected readonly art = text09;
}

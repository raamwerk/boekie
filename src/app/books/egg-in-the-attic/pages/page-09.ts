import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page09 } from '../art/baked';

@Component({
  selector: 'app-egg-in-the-attic-page-09',
  imports: [Art],
  template: `
    <app-art
      class="art"
      [art]="art"
      label="Jimmy zit bij Pom op schoot en kijkt tevreden naar haar op. Pom leunt een beetje opzij en heeft een arm om hem heen, zodat je hun gezichten allebei goed ziet. Tim en Benny zitten ernaast en juichen. Er liggen nog stukjes eierschaal om hen heen."
    />
  `,
  styleUrl: '../book.css',
})
export class Page09 {
  protected readonly art = page09;
}

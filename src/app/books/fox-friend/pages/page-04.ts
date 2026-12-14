import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page04 } from '../art/baked';

@Component({
  selector: 'app-fox-friend-page-04',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Vos raakt Egel aan en prikt zich aan zijn stekels." />
    <p class="text top">
      Daar is <b>Egel</b>! ‘Wil jij mijn vriendje zijn?’ <b>‘Au!’</b> zegt Vos. Egel prikt.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Page04 {
  protected readonly art = page04;
}

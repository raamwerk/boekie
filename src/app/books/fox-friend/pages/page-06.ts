import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page06 } from '../art/baked';

@Component({
  selector: 'app-fox-friend-page-06',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Vos zit verdrietig op een boomstronk." />
    <p class="text top">Vos gaat zitten. Vos is een beetje verdrietig.</p>
  `,
  styleUrl: '../book.css',
})
export class Page06 {
  protected readonly art = page06;
}

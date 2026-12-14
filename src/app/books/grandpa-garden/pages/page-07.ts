import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page07 } from '../art/baked';

@Component({
  selector: 'app-grandpa-garden-page-07',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Een enorme zonnebloem, nog groter dan opa. Opa en het kind kijken omhoog." />
    <p class="text top">Het is een zonnebloem!<br />Hij is nog groter dan opa.</p>
  `,
  styleUrl: '../book.css',
})
export class Page07 {
  protected readonly art = page07;
}

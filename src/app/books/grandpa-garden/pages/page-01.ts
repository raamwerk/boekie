import { Component } from '@angular/core';
import { Art } from '../../../shared/art';
import { page01 } from '../art/baked';

@Component({
  selector: 'app-grandpa-garden-page-01',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" label="Opa zwaait bij het hekje van zijn tuin. Het kind loopt naar hem toe." />
    <p class="text top">Ik ga naar opa.<br />Opa heeft een tuin.</p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {
  protected readonly art = page01;
}

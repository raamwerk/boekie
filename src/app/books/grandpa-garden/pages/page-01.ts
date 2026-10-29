import { Component } from '@angular/core';

@Component({
  selector: 'app-grandpa-garden-page-01',
  template: `
    <object
      class="art"
      type="image/svg+xml"
      data="books/grandpa-garden/art/page-01.svg"
      role="img"
      tabindex="-1"
      aria-label="Opa zwaait bij het hekje van zijn tuin. Het kind loopt naar hem toe."
    ></object>
    <p class="text top">Ik ga naar opa.<br />Opa heeft een tuin.</p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {}

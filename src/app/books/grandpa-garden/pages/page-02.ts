import { Component } from '@angular/core';

@Component({
  selector: 'app-grandpa-garden-page-02',
  template: `
    <object
      class="art"
      type="image/svg+xml"
      data="books/grandpa-garden/art/page-02.svg"
      role="img"
      tabindex="-1"
      aria-label="Twee handen leggen een piepklein zaadje in een kuiltje in de aarde."
    ></object>
    <p class="text top">We stoppen een zaadje in de grond. <span class="big">Heel klein!</span></p>
  `,
  styleUrl: '../book.css',
})
export class Page02 {}

import { Component } from '@angular/core';

@Component({
  selector: 'app-fox-friend-page-01',
  template: `
    <object
      class="art"
      type="image/svg+xml"
      data="books/fox-friend/art/page-01.svg"
      role="img"
      tabindex="-1"
      aria-label="Vos staat alleen in het bos, tussen de bomen."
    ></object>
    <p class="text top">Dit is <b>Vos</b>. Vos woont in het bos. Maar Vos is alleen.</p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {}

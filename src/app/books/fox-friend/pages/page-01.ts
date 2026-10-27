import { Component } from '@angular/core';

@Component({
  selector: 'app-fox-friend-page-01',
  template: `
    <img
      class="art"
      src="books/fox-friend/art/page-01.svg"
      alt="Vos staat alleen in het bos, tussen de bomen."
    />
    <p class="text top">Dit is <b>Vos</b>. Vos woont in het bos. Maar Vos is alleen.</p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {}

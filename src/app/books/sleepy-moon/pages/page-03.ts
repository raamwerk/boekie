import { Component } from '@angular/core';

@Component({
  selector: 'app-sleepy-moon-page-03',
  template: `
    <object
      class="art"
      type="image/svg+xml"
      data="books/sleepy-moon/art/page-03.svg"
      role="img"
      tabindex="-1"
      aria-label="Een uil op een tak zingt een liedje voor de maan."
    ></object>
    <p class="text bottom">
      De uil hoort het. ‘Zal ik een liedje voor je zingen?’ <em>Oehoe, oehoe…</em>
    </p>
  `,
  styleUrl: '../book.css',
})
export class Page03 {}

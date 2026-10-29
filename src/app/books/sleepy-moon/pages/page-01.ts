import { Component } from '@angular/core';

@Component({
  selector: 'app-sleepy-moon-page-01',
  template: `
    <object
      class="art"
      type="image/svg+xml"
      data="books/sleepy-moon/art/page-01.svg"
      role="img"
      tabindex="-1"
      aria-label="Een slapend dorpje in de nacht, met de maan hoog in de lucht."
    ></object>
    <p class="text bottom">Het is nacht. Alle dieren slapen. Maar de maan is nog wakker.</p>
  `,
  styleUrl: '../book.css',
})
export class Page01 {}

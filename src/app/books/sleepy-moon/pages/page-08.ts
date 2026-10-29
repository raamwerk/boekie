import { Component } from '@angular/core';

@Component({
  selector: 'app-sleepy-moon-page-08',
  template: `
    <object
      class="art"
      type="image/svg+xml"
      data="books/sleepy-moon/art/page-08.svg"
      role="img"
      tabindex="-1"
      aria-label="De zon komt op. De maan slaapt in de wolken."
    ></object>
    <p class="text top dawn">En dan komt de zon op. Slaap lekker, maan. <em>Tot vanavond!</em></p>
  `,
  styleUrl: '../book.css',
  styles: `
    .dawn {
      text-shadow: 0 0.3cqw 1.6cqw rgb(40 30 90 / 0.7);
    }
  `,
})
export class Page08 {}

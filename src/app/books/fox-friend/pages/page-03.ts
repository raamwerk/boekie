import { Component } from '@angular/core';

@Component({
  selector: 'app-fox-friend-page-03',
  template: `
    <object
      class="art"
      type="image/svg+xml"
      data="books/fox-friend/art/page-03.svg"
      role="img"
      tabindex="-1"
      aria-label="Vos praat met een grote grijze steen."
    ></object>
    <p class="text top">
      ‘Wil jij mijn vriendje zijn?’ vraagt Vos aan de steen. De steen zegt óók niks.
    </p>
  `,
  styleUrl: '../book.css',
})
export class Page03 {}

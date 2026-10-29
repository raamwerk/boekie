import { Component } from '@angular/core';

@Component({
  selector: 'app-fox-friend-page-02',
  template: `
    <object
      class="art"
      type="image/svg+xml"
      data="books/fox-friend/art/page-02.svg"
      role="img"
      tabindex="-1"
      aria-label="Vos kijkt omhoog naar een grote boom."
    ></object>
    <p class="text top">‘Wil jij mijn vriendje zijn?’ vraagt Vos aan de boom. De boom zegt niks.</p>
  `,
  styleUrl: '../book.css',
})
export class Page02 {}

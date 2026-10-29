import { Component } from '@angular/core';

@Component({
  selector: 'app-sleepy-moon-page-02',
  template: `
    <object
      class="art"
      type="image/svg+xml"
      data="books/sleepy-moon/art/page-02.svg"
      role="img"
      tabindex="-1"
      aria-label="De maan zucht diep tussen de sterren."
    ></object>
    <p class="text top">‘Ik kan niet slapen,’ zucht de maan. ‘Het is veel te stil.’</p>
  `,
  styleUrl: '../book.css',
})
export class Page02 {}

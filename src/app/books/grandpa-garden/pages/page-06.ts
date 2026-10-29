import { Component } from '@angular/core';

@Component({
  selector: 'app-grandpa-garden-page-06',
  template: `
    <object
      class="art"
      type="image/svg+xml"
      data="books/grandpa-garden/art/page-06.svg"
      role="img"
      tabindex="-1"
      aria-label="Drie plantjes naast elkaar: klein, groter en nog groter."
    ></object>
    <p class="text top">
      Elke dag wordt het plantje groter. En groter. En <span class="big">groter.</span>
    </p>
  `,
  styleUrl: '../book.css',
})
export class Page06 {}

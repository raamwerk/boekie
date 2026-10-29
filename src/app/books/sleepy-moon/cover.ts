import { Component } from '@angular/core';

@Component({
  selector: 'app-sleepy-moon-cover',
  template: `
    <object
      class="art"
      type="image/svg+xml"
      data="books/sleepy-moon/art/cover.svg"
      aria-hidden="true"
      tabindex="-1"
    ></object>
    <h2 class="title">De maan<br /><span>kan niet slapen</span></h2>
  `,
  styleUrl: './book.css',
  styles: `
    .title {
      position: absolute;
      inset: 7cqw 6cqw auto;
      margin: 0;
      text-align: center;
      font-size: 13.5cqw;
      font-weight: 650;
      line-height: 0.95;
      color: #ffe7a3;
      text-shadow: 0 0.6cqw 2.4cqw rgb(5 10 35 / 0.8);
    }

    .title span {
      display: block;
      margin-top: 1.5cqw;
      font-size: 8.4cqw;
      font-weight: 400;
      font-style: italic;
      color: #fdf3d8;
    }
  `,
})
export class SleepyMoonCover {}

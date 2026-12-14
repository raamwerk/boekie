import { Component } from '@angular/core';
import { Art } from '../../shared/art';
import { cover } from './art/baked';

@Component({
  selector: 'app-grandpa-garden-cover',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" priority sizes="min(100vw, 75vh)" />
    <h2 class="title">In de tuin<br />van <span>opa</span></h2>
  `,
  styleUrl: './book.css',
  styles: `
    .title {
      position: absolute;
      inset: 7cqw 6cqw auto;
      margin: 0;
      font-weight: 400;
      font-size: 14cqw;
      line-height: 0.95;
      text-align: center;
      color: #3a3a4a;
      rotate: -2deg;
    }

    .title span {
      color: #d1495b;
      font-size: 1.2em;
    }
  `,
})
export class GrandpaGardenCover {
  protected readonly art = cover;
}

import { Component } from '@angular/core';
import { Art } from '../../shared/art';
import { cover } from './art/baked';

@Component({
  selector: 'app-fox-friend-cover',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" priority sizes="min(100vw, 75vh)" />
    <h2 class="title"><span>Vos</span> zoekt een vriendje</h2>
  `,
  styleUrl: './book.css',
  styles: `
    .title {
      position: absolute;
      inset: 6cqw 7cqw auto;
      margin: 0;
      text-align: center;
      font-family: 'Lilita One', sans-serif;
      font-weight: 400;
      font-size: 10cqw;
      line-height: 1;
      color: #3d2b35;
      text-wrap: balance;
    }

    .title span {
      display: block;
      font-size: 24cqw;
      color: #e2702c;
    }
  `,
})
export class FoxFriendCover {
  protected readonly art = cover;
}

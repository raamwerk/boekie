import { Component } from '@angular/core';
import { Art } from '../../shared/art';
import { cover } from './art/baked';

@Component({
  selector: 'app-it-was-a-wonder-cover',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" priority sizes="min(100vw, 75vh)" />
    <h2 class="title">Het was een wonder!</h2>
  `,
  styleUrl: './book.css',
  styles: `
    .title {
      position: absolute;
      inset: 7cqw 6cqw auto;
      margin: 0;
      text-align: center;
      font-family: 'Chewy', sans-serif;
      font-weight: 400;
      font-size: 17cqw;
      line-height: 1;
      color: #fff8ea;
      -webkit-text-stroke: 2.4cqw #2a1650;
      paint-order: stroke fill;
      rotate: -3deg;
      text-wrap: balance;
    }
  `,
})
export class ItWasAWonderCover {
  protected readonly art = cover;
}

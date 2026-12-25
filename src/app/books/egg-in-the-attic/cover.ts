import { Component } from '@angular/core';
import { Art } from '../../shared/art';
import { cover } from './art/baked';

interface Letter {
  readonly char: string;
  /** Degrees. */
  readonly turn: number;
  /** Down (or up, when negative), in em. */
  readonly hop: number;
}

/** The letters of the title dance: each has its own turn and hop. */
const LINES: readonly (readonly Letter[])[] = [
  letters('Het ei', [-7, 5, -3, 0, 6, -6], [0.03, -0.04, 0.04, 0, -0.03, 0.03]),
  letters('op zolder', [-5, 6, 0, -6, 5, -4, 6, -5, 7], [0.03, -0.04, 0, 0.02, -0.04, 0.03, -0.02, 0.03, -0.03]),
];

function letters(text: string, turns: readonly number[], hops: readonly number[]): readonly Letter[] {
  return [...text].map((char, i) => ({ char, turn: turns[i], hop: hops[i] }));
}

@Component({
  selector: 'app-egg-in-the-attic-cover',
  imports: [Art],
  template: `
    <app-art class="art" [art]="art" priority sizes="min(100vw, 75vh)" />
    <h2 class="title">
      <span class="sr-only">Het ei op zolder</span>
      <!-- Twice: all outlines lie behind all letters, so no outline cuts into the letter before it. -->
      @for (layer of ['edge', 'fill']; track layer) {
        <span [class]="layer" aria-hidden="true">
          @for (line of lines; track $index) {
            <span class="line">
              @for (letter of line; track $index) {
                <span class="letter" [style.translate]="'0 ' + letter.hop + 'em'" [style.rotate.deg]="letter.turn">{{ letter.char }}</span>
              }
            </span>
          }
        </span>
      }
    </h2>
  `,
  styleUrl: './book.css',
  styles: `
    .title {
      position: absolute;
      inset: 4.5cqw 0 auto;
      margin: 0;
      font-family: 'DynaPuff', sans-serif;
      font-weight: 700;
      font-size: 14.6cqw;
      line-height: 1.02;
      color: #ffcf4a;
    }

    .edge {
      display: block;
      -webkit-text-stroke: 2.8cqw #26323f;
      paint-order: stroke fill;
    }

    .fill {
      position: absolute;
      inset: 0;
    }

    .line {
      display: flex;
      justify-content: center;
      gap: 0.03em;
    }

    .letter {
      white-space: pre;
    }
  `,
})
export class EggInTheAtticCover {
  protected readonly art = cover;
  protected readonly lines = LINES;
}

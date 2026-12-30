import { afterNextRender, Component, ElementRef, output, viewChild } from '@angular/core';
import { IMAGE_LOADER, NgOptimizedImage } from '@angular/common';
import { bakedLoader } from '../shared/art';
import { cheerPicture } from './characters';

/** The compliment for whoever finds all pairs, from uncle Willem. */
@Component({
  selector: 'app-memory-cheer',
  imports: [NgOptimizedImage],
  providers: [{ provide: IMAGE_LOADER, useValue: bakedLoader }],
  template: `
    <img
      class="willem"
      [ngSrc]="src"
      [ngSrcset]="srcset"
      [loaderParams]="{ largest }"
      sizes="min(90vmin, 34rem)"
      width="960"
      height="960"
      loading="eager"
      alt="Oom Willem steekt zijn duim omhoog."
    />
    <div class="message">
      <h2 id="cheer-title">Goed gedaan!</h2>
      <p>Je hebt alle paren gevonden.</p>
      <button #button type="button" class="again" (click)="again.emit()">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M18.1 16.3A7.5 7.5 0 1 1 17.3 6.7L20 9.4M20 4v5.4h-5.4"
            fill="none"
            stroke="currentColor"
            stroke-width="2.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        Nog een keer
      </button>
    </div>
  `,
  host: { role: 'region', 'aria-labelledby': 'cheer-title' },
  styleUrl: './memory-cheer.css',
})
export class MemoryCheer {
  readonly again = output();

  protected readonly src = `memory/${cheerPicture.id}`;
  protected readonly srcset = cheerPicture.widths.map((width) => `${width}w`).join(', ');
  protected readonly largest = cheerPicture.widths.at(-1);

  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');

  constructor() {
    afterNextRender(() => this.button().nativeElement.focus());
  }
}

import { Component, computed, input } from '@angular/core';
import { IMAGE_LOADER, NgOptimizedImage } from '@angular/common';
import { bakedLoader } from '../shared/art';
import { MemoryCharacter, CARD_WIDTHS } from './characters';

/** The face of a memory card: a character on its own colour. Decorative; name it where you use it. */
@Component({
  selector: 'app-character-picture',
  imports: [NgOptimizedImage],
  providers: [{ provide: IMAGE_LOADER, useValue: bakedLoader }],
  template: `
    <span class="picture">
      <img
        [ngSrc]="src()"
        [ngSrcset]="srcset"
        [loaderParams]="{ largest }"
        [sizes]="sizes()"
        loading="eager"
        fill
        alt=""
      />
    </span>
  `,
  host: { '[style.background]': 'character().color' },
  styles: `
    :host {
      display: block;
      padding: 6%;
    }

    .picture {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
})
export class CharacterPicture {
  readonly character = input.required<MemoryCharacter>();
  /** How wide the picture is shown, as an `<img sizes>` value. */
  readonly sizes = input.required<string>();

  protected readonly src = computed(() => `memory/${this.character().id}`);
  protected readonly srcset = CARD_WIDTHS.map((width) => `${width}w`).join(', ');
  protected readonly largest = CARD_WIDTHS.at(-1);
}

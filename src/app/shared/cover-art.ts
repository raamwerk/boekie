import { Component, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { Book } from '../core/book';

/**
 * A book's front cover with a hint of a spine and gloss. Used both on the shelf
 * and in the reader, so the shared view transition morphs identical pixels.
 */
@Component({
  selector: 'app-cover-art',
  imports: [NgComponentOutlet],
  template: `<ng-container *ngComponentOutlet="book().cover" />`,
  styles: `
    :host {
      position: relative;
      display: block;
      width: 100%;
      aspect-ratio: 3 / 4;
      overflow: hidden;
      container-type: inline-size;
      border-radius: var(--book-corners-right);
    }

    /* Spine crease and a soft sheen across the cover. */
    :host::after {
      content: '';
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        linear-gradient(
          to right,
          rgb(0 0 0 / 0.28) 0,
          rgb(255 255 255 / 0.18) 1.6cqw,
          rgb(0 0 0 / 0.12) 3.2cqw,
          transparent 6cqw
        ),
        linear-gradient(135deg, rgb(255 255 255 / 0.14), transparent 45%);
    }
  `,
})
export class CoverArt {
  readonly book = input.required<Book>();
}

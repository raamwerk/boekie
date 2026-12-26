import { Component, input } from '@angular/core';
import { HomeButton } from '../shared/home-button';
import { OpenedBook } from './book-resolver';
import { Reader } from './reader/reader';

/** Route component for `/book/:slug`: the book on its backdrop, plus the way home. */
@Component({
  selector: 'app-book-view',
  imports: [HomeButton, Reader],
  template: `
    <header>
      <app-home-button />
    </header>
    <main class="contents">
      <app-reader [book]="opened().book" [pages]="opened().pages" />
    </main>
  `,
  host: {
    class: 'fixed inset-0 block',
    '[style.background]': 'opened().book.colors.backdrop',
    '[attr.lang]': 'opened().book.language',
  },
})
export class BookView {
  readonly opened = input.required<OpenedBook>();
}

import { Component, afterNextRender } from '@angular/core';
import { RouterLink } from '@angular/router';
import { books } from '../books/registry';
import { MemoryBox } from '../memory/memory-box';
import { CoverArt } from '../shared/cover-art';
import { UpdateOffer } from './update-offer';

@Component({
  selector: 'app-shelf',
  imports: [RouterLink, CoverArt, MemoryBox, UpdateOffer],
  templateUrl: './shelf.html',
  styleUrl: './shelf.css',
})
export class Shelf {
  protected readonly books = books;
  protected readonly letters = [...'Boekie'];

  constructor() {
    // Fetch the reader and every book's pages, and the game, while the
    // shelf is idle, so a tap on a cover starts the opening transition right away.
    afterNextRender(() => {
      const idle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 200));
      idle(() => {
        void import('../book/book-view');
        void import('../memory/memory-view');
        books.forEach((book) => void book.loadPages());
      });
    });
  }
}

import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { Book, BookPages } from '../core/book';
import { findBook } from '../books/registry';

export interface OpenedBook {
  readonly book: Book;
  readonly pages: BookPages;
}

/** Loads a book's pages before the route activates, so the cover transition starts on a ready book. */
export const bookResolver: ResolveFn<OpenedBook> = async (route) => {
  const book = findBook(route.paramMap.get('slug') ?? '');
  if (!book) return new RedirectCommand(inject(Router).parseUrl('/'));
  return { book, pages: await book.loadPages() };
};

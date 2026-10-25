import { inject, Service } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { OpenedBook } from './book-resolver';

/** Uses the open book's title as the document title. */
@Service()
export class BookTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    let route = snapshot.root;
    while (route.firstChild) route = route.firstChild;
    const opened = route.data['opened'] as OpenedBook | undefined;
    this.title.setTitle(
      opened ? `${opened.book.title} · Boekie` : (this.buildTitle(snapshot) ?? 'Boekie'),
    );
  }
}

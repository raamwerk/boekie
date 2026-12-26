import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { books } from './books/registry';
import { Viewport } from './core/viewport';

describe('App routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        // jsdom has no matchMedia.
        { provide: Viewport, useValue: { layoutMode: signal('single'), reducedMotion: signal(true) } },
      ],
    });
  });

  it('shows every book on the shelf, linking to its reader', async () => {
    const harness = await RouterTestingHarness.create('/');
    const links = [...harness.routeNativeElement!.querySelectorAll('a.book')];
    expect(links.map((link) => link.querySelector(':scope > .sr-only')?.textContent)).toEqual(
      books.map((book) => book.title),
    );
    expect(links[0].getAttribute('href')).toBe('/book/sleepy-moon');
  });

  it('sends unknown paths and unknown books back to the shelf', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/somewhere');
    expect(harness.routeNativeElement?.tagName).toBe('APP-SHELF');
    await harness.navigateByUrl('/book/missing');
    expect(harness.routeNativeElement?.tagName).toBe('APP-SHELF');
    expect(TestBed.inject(Router).url).toBe('/');
  });
});

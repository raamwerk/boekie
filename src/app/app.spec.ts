import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideServiceWorker } from '@angular/service-worker';
import { routes } from './app.routes';
import { books } from './books/registry';
import { Viewport } from './core/viewport';

describe('App routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideServiceWorker('', { enabled: false }),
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

  it('opens the memory game from its box on the shelf', async () => {
    const harness = await RouterTestingHarness.create('/');
    expect(harness.routeNativeElement!.querySelector('a.box')?.getAttribute('href')).toBe('/memory');
    await harness.navigateByUrl('/memory');
    const cards = harness.routeNativeElement!.querySelectorAll<HTMLButtonElement>('app-memory-card button');
    expect(cards.length).toBe(12);
    cards[0].click();
    harness.detectChanges();
    expect(cards[0].getAttribute('aria-label')).toMatch(/^Kaart 1: /);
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

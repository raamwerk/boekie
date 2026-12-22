import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Book } from '../../core/book';
import { LayoutMode } from '../../core/leaves';
import { Viewport } from '../../core/viewport';
import { Reader } from './reader';

@Component({ selector: 'app-test-cover', template: `<p>Omslag</p>` })
class TestCover {}

@Component({ selector: 'app-test-page-a', template: `<p>Pagina A</p>` })
class PageA {}

@Component({ selector: 'app-test-page-b', template: `<p>Pagina B</p>` })
class PageB {}

@Component({ selector: 'app-test-page-c', template: `<p>Pagina C</p>` })
class PageC {}

const book: Book = {
  slug: 'test-book',
  title: 'Testboek',
  language: 'nl',
  colors: { backdrop: '#000', endpaper: '#111', backCover: '#222' },
  cover: TestCover,
  loadPages: async () => [PageA, PageB, PageC],
};

async function setup(mode: LayoutMode, overrides: Partial<Book> = {}) {
  const layoutMode = signal<LayoutMode>(mode);
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: Viewport, useValue: { layoutMode, reducedMotion: signal(true) } },
    ],
  });
  const fixture = TestBed.createComponent(Reader);
  fixture.componentRef.setInput('book', { ...book, ...overrides });
  fixture.componentRef.setInput('pages', [PageA, PageB, PageC]);
  await fixture.whenStable();

  const press = async (key: string) => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key }));
    await fixture.whenStable();
  };
  const angles = () =>
    [...fixture.nativeElement.querySelectorAll('.leaf')].map(
      (leaf: HTMLElement) => leaf.style.transform.match(/rotateY\((.*)\)/)?.[1],
    );
  const visibleText = () =>
    [...fixture.nativeElement.querySelectorAll('.face:not([aria-hidden="true"])')]
      .map((face: HTMLElement) => face.textContent?.trim())
      .filter(Boolean);
  return { fixture, layoutMode, press, angles, visibleText };
}

describe('Reader', () => {
  it('starts closed on the cover', async () => {
    const { angles, visibleText } = await setup('spread');
    expect(angles()).toEqual(['0deg', '0deg', '0deg', '0deg']);
    expect(visibleText()).toEqual(['Omslag']);
  });

  it('opens and turns spreads with the arrow keys', async () => {
    const { press, angles, visibleText } = await setup('spread');
    await press('ArrowRight');
    expect(angles()).toEqual(['-180deg', '0deg', '0deg', '0deg']);
    expect(visibleText()).toEqual(['Pagina A']);

    await press('ArrowRight');
    expect(visibleText()).toEqual(['Pagina B', 'Pagina C']);

    await press('ArrowLeft');
    expect(visibleText()).toEqual(['Pagina A']);
  });

  for (const mode of ['single', 'spread'] as const) {
    it(`reads to the back cover and no further (${mode}, odd page count)`, async () => {
      const { press, angles } = await setup(mode);
      for (let i = 0; i < 10; i++) await press('ArrowRight');
      expect(angles().every((angle) => angle === '-180deg')).toBe(true);
    });
  }

  it('keeps the current page when the layout changes', async () => {
    const { fixture, press, layoutMode, visibleText } = await setup('single');
    await press('ArrowRight');
    await press('ArrowRight');
    expect(visibleText()).toEqual(['Pagina B']);

    layoutMode.set('spread');
    await fixture.whenStable();
    expect(visibleText()).toEqual(['Pagina B', 'Pagina C']);
  });

  it('advises landscape in portrait, but lets the reader continue', async () => {
    const { fixture, layoutMode, press, visibleText } = await setup('single', {
      firstPage: 'left',
      preferredOrientation: 'landscape',
    });
    await press('ArrowRight');
    expect(visibleText()[0]).toContain('liggend');
    await press('ArrowRight');
    expect(visibleText()).toEqual(['Pagina A']);

    await press('ArrowLeft');
    layoutMode.set('spread');
    await fixture.whenStable();
    expect(visibleText()).toEqual(['Pagina A', 'Pagina B']);
  });

  it('turns pages without 3D animation when reduced motion is preferred', async () => {
    // setup() runs with reducedMotion: true.
    const { fixture } = await setup('spread');
    expect(fixture.nativeElement.querySelector('.book').classList).toContain('instant');
  });

  it('goes back to the shelf on Escape', async () => {
    const { press } = await setup('spread');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    await press('Escape');
    expect(navigate).toHaveBeenCalledWith('/');
  });
});

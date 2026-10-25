import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RedirectCommand,
  RouterStateSnapshot,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { bookResolver, OpenedBook } from './book-resolver';

function resolve(slug: string) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const route = { paramMap: convertToParamMap({ slug }) } as ActivatedRouteSnapshot;
  return TestBed.runInInjectionContext(() =>
    bookResolver(route, {} as RouterStateSnapshot),
  ) as Promise<OpenedBook | RedirectCommand>;
}

describe('bookResolver', () => {
  it('resolves a known book with its pages', async () => {
    const result = (await resolve('fox-friend')) as OpenedBook;
    expect(result.book.slug).toBe('fox-friend');
    expect(result.pages.length).toBe(8);
  });

  it('redirects unknown books to the shelf', async () => {
    const result = await resolve('nope');
    expect(result).toBeInstanceOf(RedirectCommand);
    expect((result as RedirectCommand).redirectTo.toString()).toBe('/');
  });
});

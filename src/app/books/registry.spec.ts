import { books, findBook } from './registry';

describe('book registry', () => {
  it('has unique, URL-safe slugs', () => {
    const slugs = books.map((book) => book.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('finds books by slug', () => {
    expect(findBook('sleepy-moon')?.title).toBe('De maan kan niet slapen');
    expect(findBook('does-not-exist')).toBeUndefined();
  });

  it('loads pages for every book', async () => {
    for (const book of books) {
      const pages = await book.loadPages();
      expect(pages.length, book.slug).toBeGreaterThan(0);
    }
  });
});

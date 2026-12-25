import { Book } from '../core/book';
import { sleepyMoon } from './sleepy-moon/book';
import { foxFriend } from './fox-friend/book';
import { grandpaGarden } from './grandpa-garden/book';
import { itWasAWonder } from './it-was-a-wonder/book';
import { eggInTheAttic } from './egg-in-the-attic/book';

/** All books, in the order they stand on the shelf. */
export const books: readonly Book[] = [sleepyMoon, foxFriend, grandpaGarden, itWasAWonder, eggInTheAttic];

export function findBook(slug: string): Book | undefined {
  return books.find((book) => book.slug === slug);
}

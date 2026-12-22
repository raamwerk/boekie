import { Type } from '@angular/core';
import { PageLayout } from './leaves';

/**
 * A book in the collection. The metadata and cover are bundled with the shelf;
 * the pages are loaded lazily so every book ends up in its own chunk.
 */
export interface Book extends PageLayout {
  /** URL-safe English identifier, used in routes: `/book/<slug>`. */
  readonly slug: string;
  /** Title as shown to readers, in the book's language. */
  readonly title: string;
  /** BCP 47 language tag of the book's content, e.g. `nl`. */
  readonly language: string;
  readonly colors: BookColors;
  /** Front cover, designed on the same 3:4 canvas as the pages. */
  readonly cover: Type<unknown>;
  /** Content pages in reading order, excluding the covers. */
  readonly loadPages: () => Promise<BookPages>;
}

export interface BookColors {
  /** Screen background behind the book while reading. */
  readonly backdrop: string;
  /** Inside of the covers. */
  readonly endpaper: string;
  /** Outside of the back cover. */
  readonly backCover: string;
}

export type BookPages = readonly Type<unknown>[];
